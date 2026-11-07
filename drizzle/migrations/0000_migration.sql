
CREATE TABLE public.usuarios (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nombre text NOT NULL,
  correo text NOT NULL UNIQUE,
  telefono text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.usuarios TO authenticated;
GRANT ALL ON public.usuarios TO service_role;
ALTER TABLE public.usuarios ENABLE ROW LEVEL SECURITY;
CREATE POLICY "usuario ve su perfil" ON public.usuarios FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "usuario edita su perfil" ON public.usuarios FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

CREATE TABLE public.membresias (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id uuid NOT NULL REFERENCES public.usuarios(id) ON DELETE CASCADE,
  plan text NOT NULL CHECK (plan IN ('Básico','Premium','VIP')),
  estado text NOT NULL DEFAULT 'Activa' CHECK (estado IN ('Activa','Vencida')),
  fecha_inicio date NOT NULL DEFAULT current_date,
  fecha_fin date NOT NULL
);
GRANT SELECT ON public.membresias TO authenticated;
GRANT ALL ON public.membresias TO service_role;
ALTER TABLE public.membresias ENABLE ROW LEVEL SECURITY;
CREATE POLICY "ver mi membresia" ON public.membresias FOR SELECT TO authenticated USING (auth.uid() = usuario_id);

CREATE TABLE public.clases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre text NOT NULL,
  instructor text NOT NULL,
  fecha date NOT NULL,
  hora time NOT NULL,
  capacidad_maxima int NOT NULL CHECK (capacidad_maxima > 0),
  cupos_disponibles int NOT NULL CHECK (cupos_disponibles >= 0),
  CHECK (cupos_disponibles <= capacidad_maxima)
);
GRANT SELECT ON public.clases TO authenticated;
GRANT ALL ON public.clases TO service_role;
ALTER TABLE public.clases ENABLE ROW LEVEL SECURITY;
CREATE POLICY "clases visibles" ON public.clases FOR SELECT TO authenticated USING (true);

CREATE TABLE public.reservas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id uuid NOT NULL REFERENCES public.usuarios(id) ON DELETE CASCADE,
  clase_id uuid NOT NULL REFERENCES public.clases(id) ON DELETE CASCADE,
  fecha_reserva timestamptz NOT NULL DEFAULT now(),
  UNIQUE (usuario_id, clase_id)
);
GRANT SELECT ON public.reservas TO authenticated;
GRANT ALL ON public.reservas TO service_role;
ALTER TABLE public.reservas ENABLE ROW LEVEL SECURITY;
CREATE POLICY "ver mis reservas" ON public.reservas FOR SELECT TO authenticated USING (auth.uid() = usuario_id);

CREATE TABLE public.rutinas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id uuid NOT NULL REFERENCES public.usuarios(id) ON DELETE CASCADE,
  nombre_rutina text NOT NULL DEFAULT 'Full Body',
  ejercicio text NOT NULL,
  series int NOT NULL,
  repeticiones int NOT NULL,
  observaciones text
);
GRANT SELECT ON public.rutinas TO authenticated;
GRANT ALL ON public.rutinas TO service_role;
ALTER TABLE public.rutinas ENABLE ROW LEVEL SECURITY;
CREATE POLICY "ver mi rutina" ON public.rutinas FOR SELECT TO authenticated USING (auth.uid() = usuario_id);

-- Estado derivado de la fecha al consultar
CREATE OR REPLACE VIEW public.v_membresias WITH (security_invoker = true) AS
SELECT id, usuario_id, plan,
  CASE WHEN fecha_fin >= current_date THEN 'Activa' ELSE 'Vencida' END AS estado,
  fecha_inicio, fecha_fin
FROM public.membresias;
GRANT SELECT ON public.v_membresias TO authenticated;

-- Alta automática al registrarse
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.usuarios (id, nombre, correo)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'nombre', split_part(NEW.email,'@',1)), NEW.email);
  INSERT INTO public.membresias (usuario_id, plan, fecha_inicio, fecha_fin)
  VALUES (NEW.id, 'Básico', current_date, current_date + 30);
  INSERT INTO public.rutinas (usuario_id, nombre_rutina, ejercicio, series, repeticiones, observaciones) VALUES
    (NEW.id,'Tren Superior','Press de banca',4,10,'Controlar la bajada'),
    (NEW.id,'Tren Superior','Remo con barra',4,10,'Espalda recta'),
    (NEW.id,'Tren Inferior','Sentadilla',4,12,'Rodillas alineadas'),
    (NEW.id,'Tren Inferior','Peso muerto rumano',3,10,'Cadera atrás'),
    (NEW.id,'Cardio','Bicicleta estática',1,20,'20 minutos ritmo moderado'),
    (NEW.id,'Full Body','Burpees',3,15,'Descanso 60 s');
  RETURN NEW;
END $$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ReservaService: reservar con control de cupos
CREATE OR REPLACE FUNCTION public.reservar_clase(p_clase_id uuid)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_uid uuid := auth.uid(); v_id uuid; v_cupos int;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'No autenticado'; END IF;
  IF EXISTS (SELECT 1 FROM reservas WHERE usuario_id=v_uid AND clase_id=p_clase_id) THEN
    RAISE EXCEPTION 'Ya tienes una reserva en esta clase'; END IF;
  SELECT cupos_disponibles INTO v_cupos FROM clases WHERE id=p_clase_id FOR UPDATE;
  IF v_cupos IS NULL THEN RAISE EXCEPTION 'Clase no encontrada'; END IF;
  IF v_cupos <= 0 THEN RAISE EXCEPTION 'No hay cupos disponibles'; END IF;
  UPDATE clases SET cupos_disponibles = cupos_disponibles - 1 WHERE id=p_clase_id;
  INSERT INTO reservas (usuario_id, clase_id) VALUES (v_uid, p_clase_id) RETURNING id INTO v_id;
  RETURN v_id;
END $$;

CREATE OR REPLACE FUNCTION public.cancelar_reserva(p_reserva_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_clase uuid;
BEGIN
  DELETE FROM reservas WHERE id=p_reserva_id AND usuario_id=auth.uid() RETURNING clase_id INTO v_clase;
  IF v_clase IS NULL THEN RAISE EXCEPTION 'Reserva no encontrada'; END IF;
  UPDATE clases SET cupos_disponibles = LEAST(capacidad_maxima, cupos_disponibles + 1) WHERE id=v_clase;
END $$;

-- MembresiaService: renovación simulada (sin pagos)
CREATE OR REPLACE FUNCTION public.renovar_membresia(p_plan text, p_meses int)
RETURNS date LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_uid uuid := auth.uid(); v_fin date; v_base date;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'No autenticado'; END IF;
  IF p_plan NOT IN ('Básico','Premium','VIP') OR p_meses NOT IN (1,3,6,12) THEN RAISE EXCEPTION 'Datos inválidos'; END IF;
  SELECT fecha_fin INTO v_fin FROM membresias WHERE usuario_id=v_uid ORDER BY fecha_fin DESC LIMIT 1;
  v_base := GREATEST(COALESCE(v_fin, current_date), current_date);
  v_fin := (v_base + make_interval(months => p_meses))::date;
  UPDATE membresias SET plan=p_plan, fecha_fin=v_fin, estado='Activa',
    fecha_inicio = CASE WHEN fecha_fin < current_date THEN current_date ELSE fecha_inicio END
  WHERE usuario_id=v_uid;
  IF NOT FOUND THEN INSERT INTO membresias(usuario_id,plan,fecha_inicio,fecha_fin) VALUES (v_uid,p_plan,current_date,v_fin); END IF;
  RETURN v_fin;
END $$;

REVOKE EXECUTE ON FUNCTION public.reservar_clase(uuid), public.cancelar_reserva(uuid), public.renovar_membresia(text,int) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.reservar_clase(uuid), public.cancelar_reserva(uuid), public.renovar_membresia(text,int) TO authenticated;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

INSERT INTO public.clases (nombre, instructor, fecha, hora, capacidad_maxima, cupos_disponibles) VALUES
('Crossfit','Andrés Ruiz', current_date + 1, '07:00', 15, 15),
('Yoga','Laura Martínez', current_date + 1, '18:00', 20, 20),
('Spinning','Diego Torres', current_date + 2, '06:30', 12, 12),
('Funcional','Camila Rojas', current_date + 3, '19:00', 18, 18),
('Zumba','Valentina Díaz', current_date + 4, '17:30', 25, 25),
('Crossfit','Andrés Ruiz', current_date + 5, '07:00', 15, 2),
('Yoga','Laura Martínez', current_date + 6, '08:00', 20, 20),
('Spinning','Diego Torres', current_date + 8, '18:30', 12, 0);

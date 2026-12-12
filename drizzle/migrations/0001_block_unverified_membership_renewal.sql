CREATE OR REPLACE FUNCTION public.renovar_membresia(p_plan text, p_meses integer)
RETURNS date
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $function$
BEGIN
  RAISE EXCEPTION USING ERRCODE = '42501', MESSAGE = 'La simulación no modifica la membresía. La activación requiere un pago verificado.';
END;
$function$;
REVOKE EXECUTE ON FUNCTION public.renovar_membresia(text, integer) FROM PUBLIC, anon, authenticated, service_role;
COMMENT ON FUNCTION public.renovar_membresia(text, integer) IS 'DEPRECATED: unverified renewal is blocked; academic simulations calculate estimates without persisting membership changes.';
DO $test$
DECLARE v_plan text; v_months integer;
BEGIN
  IF has_function_privilege('authenticated', 'public.renovar_membresia(text,integer)', 'EXECUTE') OR has_function_privilege('anon', 'public.renovar_membresia(text,integer)', 'EXECUTE') THEN
    RAISE EXCEPTION 'Unverified renewal remains callable';
  END IF;
  FOREACH v_plan IN ARRAY ARRAY['Básico', 'Premium', 'VIP'] LOOP
    FOREACH v_months IN ARRAY ARRAY[1, 3, 6, 12] LOOP
      BEGIN
        PERFORM public.renovar_membresia(v_plan, v_months);
        RAISE EXCEPTION 'Unverified renewal unexpectedly succeeded';
      EXCEPTION WHEN insufficient_privilege THEN
        NULL;
      END;
    END LOOP;
  END LOOP;
END;
$test$;
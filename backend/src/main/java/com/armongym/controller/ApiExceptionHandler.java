package com.armongym.controller;

import com.armongym.domain.ReglaNegocioException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.*;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.converter.HttpMessageNotReadableException;
import java.util.Map;

@RestControllerAdvice
public class ApiExceptionHandler {
    @ExceptionHandler(ReglaNegocioException.class) public ResponseEntity<Map<String,String>> negocio(ReglaNegocioException e) { return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("error",e.getMessage())); }
    @ExceptionHandler(MethodArgumentNotValidException.class) public ResponseEntity<Map<String,String>> validacion(MethodArgumentNotValidException e) { var f=e.getBindingResult().getFieldError();return ResponseEntity.badRequest().body(Map.of("error",f==null?"Datos inválidos":f.getField()+": "+f.getDefaultMessage())); }
    @ExceptionHandler(HttpMessageNotReadableException.class) public ResponseEntity<Map<String,String>> formato() { return ResponseEntity.badRequest().body(Map.of("error","Formato de solicitud inválido")); }
    @ExceptionHandler(DataIntegrityViolationException.class) public ResponseEntity<Map<String,String>> integridad() { return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("error","El registro ya existe o incumple una regla de integridad")); }
}

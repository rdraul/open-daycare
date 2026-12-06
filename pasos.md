# Flujo de trabajo — Spec Driven Development (SDD)

Este documento describe el proceso recomendado para desarrollar nuevas funcionalidades en el proyecto, siguiendo la metodología SDD.

## 1. Describir el problema

Redactar claramente el problema o requerimiento a resolver.

Utilizar la habilidad `/spec` para crear el artefacto SDD (especificación técnica).

## 2. Revisión y aprobación

Revisar el artefacto generado por `/spec` y aprobarlo solo si cumple los requisitos definidos.

## 3. Implementación

Ejecutar `/spec-impl` para comenzar la implementación guiada por el SDD.

## 4. Revisión paso a paso

Verificar cada avance de la implementación de forma iterativa, asegurando que cada parte cumpla con lo especificado.

## 5. Ajustes rápidos

Para cambios menores o correcciones, usar indicaciones de un disparo (one-shot prompts).

## 6. Verificación automática

Apoyarse en el agente `@spec-verifier` para validar la implementación contra los criterios de aceptación del spec.

## 7. Marcar como implementar

Actualizar el estado del spec a `"implementado"`.

## 8. Publicar cambios

Subir la rama al repositorio de GitHub y abrir un pull request.

## 9. Fusionar y limpiar remotamente

Hacer merge del pull request en GitHub y eliminar la rama del repositorio remoto.

## 10. Sincronizar el entorno local

Cambiar a la rama `main`, hacer `pull` para traer los cambios y eliminar la rama local si ya no es necesaria.

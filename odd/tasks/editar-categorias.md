# editar-categorias

> Documento de feature ODD. Única autoridad de este trabajo. Memoria: `odd-editar-categorias`.
> Rama: `feat/editar-categorias` (sale de `develop` en `79acd17`). Vault: [[0013 Categorías y cuentas iniciales]], [[Hoja de ruta 2027]] (punto 2).

## Objetivo

Que el usuario administre sus categorías: cambiar el nombre, el ícono y el color, marcar favoritas, crear nuevas y archivar las que no usa.

## Problema

Las 22 categorías tienen íconos y colores provisionales (0013) y no se pueden cambiar ni ampliar.

## Alcance

- Incluye:
  - la pantalla «Categorías» desde Más, con gastos e ingresos;
  - el formulario (nombre, ícono de una lista curada, color entre los 8 tonos, favorita);
  - crear categorías;
  - archivar solo las que no tienen movimientos (igual que las cuentas);
  - la validación del nombre (TDD: vacío o repetido dentro del mismo tipo).
- Excluye: reordenar, subcategorías, cambiar el tipo (gasto ↔ ingreso), fusionar categorías y archivar las que tienen movimientos.

## Configuración

- TDD: on (`src/domain/categories.ts`). Runner: `npm test`.
- Commits por tarea. Integración: `merge --no-ff` (0008). Sin build nueva.
- Pronóstico: unas 450 líneas de autoría.

## Tareas

- [x] **T1**: dominio con TDD: `categoryNameProblem` (vacío, largo y repetido sin distinguir mayúsculas ni tildes dentro del mismo tipo).
  - Evidencia (2026-12-20): **RED** con «Cannot find module '../categories'» (6 pruebas); **GREEN** con Jest 44/44. typecheck y lint pasan.
- [ ] **T2**: store: `addCategory`, `updateCategory`, `categoryUseCount` y `archiveCategory`.
- [ ] **T3**: pantallas: lista de categorías, formulario (ícono, color, favorita) y entrada en Más.
- [ ] **T4**: verificar en el A56.

## Progreso

- 2026-12-20: se crean el documento y la rama.

## Siguiente paso

T2.

## Log

- 2026-12-20: siguiente punto de la hoja de ruta 2027, acordado con el usuario.

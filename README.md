# 🎄 Navidad en Familia

Plataforma web para organizar celebraciones navideñas familiares: listas de regalos, amigo secreto,
responsabilidades, juegos, votaciones, cronograma y anuncios.

**Estándar de calidad:** una persona recibe su usuario por WhatsApp, entra, agrega sus opciones de regalo y
participa sin aprender a usar una aplicación complicada.

## Estado

| Entrega | Estado |
|---|---|
| Análisis y arquitectura | ✅ [docs/](docs/README.md) |
| **Primera entrega**: evento, familias, familiares con usuario y contraseña, acceso por WhatsApp, regalos con enlaces | ✅ Código y pruebas listos · ⏳ falta conectar a tu proyecto de Supabase |
| Responsabilidades y aportes (sección Celebración) | ✅ |
| Juegos, votación, unir juegos parecidos y ruleta | ✅ |
| Juegos para jugar en la app (mímica, trivia, impostor, bingo y retos), equipos al azar y marcador en el teléfono | ✅ |
| Juegos en vivo con cosas de la casa: la app explica, cronometra, da órdenes o música, y arma la lista de materiales | ✅ |
| Explicación animada y narrada de cada juego (SVG + voz grabada con Supertonic 3 en `demo/voice`; si cambia un texto, hay que regrabarlo) | ✅ |
| Amigo secreto (opcional: cada persona anota el suyo, en privado) | ✅ |
| Checklist de preparación (automático + tareas del organizador) | ✅ |
| Cronograma (con «AHORA») y anuncios (compartibles por WhatsApp) | ✅ |
| Dirección del evento con Google Maps y Waze | ✅ |
| Recordatorios por WhatsApp (por persona, al grupo y por aporte) | ✅ |
| Cuentas claras: gastos compartidos y quién le paga a quién | ✅ |
| Pantalla para la tele (cuenta regresiva a la celebración y a la medianoche) | ✅ |
| Crear la Navidad del próximo año copiando familias, integrantes y más | ✅ |
| Recuerdos del año (resumen para compartir) | ✅ |
| Mensajes navideños que se abren a la medianoche (pueden ser anónimos) | ✅ |
| Ideas de regalo por edad y presupuesto | ✅ |
| Mascotas e ilustraciones por familia | ✅ |

## Tecnología

React + TypeScript + Vite + Tailwind · TanStack Query · React Hook Form + Zod · Supabase (PostgreSQL con RLS, Auth y
Edge Functions) 

```powershell
npm install
npm test
npm run dev
```

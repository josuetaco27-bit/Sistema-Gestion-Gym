import { describe, it, expect, jest } from '@jest/globals';
import { Socio } from '../src/domain/entities/Socio.js';
import { Clase } from '../src/domain/entities/Clase.js';
import { Reserva } from '../src/domain/entities/Reserva.js';

import { RegistrarSocioUseCase } from '../src/application/socios/RegistrarSocioUseCase.js';
import { ListarSociosUseCase } from '../src/application/socios/ListarSociosUseCase.js';
import { ObtenerSocioUseCase } from '../src/application/socios/ObtenerSocioUseCase.js';
import { ActualizarSocioUseCase } from '../src/application/socios/ActualizarSocioUseCase.js';
import { EliminarSocioUseCase } from '../src/application/socios/EliminarSocioUseCase.js';

import { CrearClaseUseCase } from '../src/application/reservas/CrearClaseUseCase.js';
import { ListarClasesUseCase } from '../src/application/reservas/ListarClasesUseCase.js';
import { ListarReservasUseCase } from '../src/application/reservas/ListarReservasUseCase.js';
import { ReservarCupoUseCase } from '../src/application/reservas/ReservarCupoUseCase.js';

import { SocioController } from '../src/interfaces/controllers/SocioController.js';

describe('Pruebas Unitarias - Capa de Dominio (Entidades)', () => {
  it('Debe instanciar Socio y evaluar estaActivo() correctamente', () => {
    const activo = new Socio({
      id: 1,
      dni: '71234567',
      nombres: 'Carlos',
      apellidos: 'Pérez',
      email: 'carlos@gym.com',
      membresiaId: 1,
      estado: 'ACTIVO',
    });
    const inactivo = new Socio({
      id: 2,
      dni: '71234568',
      nombres: 'Ana',
      apellidos: 'Ruiz',
      email: 'ana@gym.com',
      membresiaId: 1,
      estado: 'INACTIVO',
    });

    expect(activo.estaActivo()).toBe(true);
    expect(inactivo.estaActivo()).toBe(false);
  });

  it('Debe instanciar Clase y Reserva y evaluar tieneCupoDisponible()', () => {
    const claseConCupo = new Clase({
      id: 10,
      nombre: 'Crossfit',
      instructor: 'Ana Gómez',
      horario: '08:00',
      cupoMaximo: 20,
      cuposDisponibles: 5,
    });
    const reserva = new Reserva({
      id: 100,
      socioId: 1,
      claseId: 10,
      estado: 'CONFIRMADA',
    });

    expect(claseConCupo.nombre).toBe('Crossfit');
    expect(claseConCupo.tieneCupoDisponible()).toBe(true);
    expect(reserva.estado).toBe('CONFIRMADA');
  });
});

describe('Pruebas Unitarias - Casos de Uso de Socios', () => {
  it('Debe ejecutar CRUD completo de Socios y lanzar 404 cuando el ID no existe', async () => {
    const mockSocioRepo = {
      create: jest.fn().mockResolvedValue({ id: 1, dni: '71234567', nombres: 'Luis' }),
      findAll: jest.fn().mockResolvedValue([{ id: 1, dni: '71234567' }]),
      findById: jest.fn()
        .mockResolvedValueOnce({ id: 1, dni: '71234567' })
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce({ id: 1, dni: '71234567' })
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce({ id: 1, dni: '71234567' })
        .mockResolvedValueOnce(null),
      update: jest.fn().mockResolvedValue({ id: 1, nombres: 'Luis Actualizado' }),
      delete: jest.fn().mockResolvedValue(true),
    };

    const registrar = new RegistrarSocioUseCase(mockSocioRepo);
    const listar = new ListarSociosUseCase(mockSocioRepo);
    const obtener = new ObtenerSocioUseCase(mockSocioRepo);
    const actualizar = new ActualizarSocioUseCase(mockSocioRepo);
    const eliminar = new EliminarSocioUseCase(mockSocioRepo);

    const creado = await registrar.execute({
      dni: '71234567',
      nombres: 'Luis',
      apellidos: 'Díaz',
      email: 'luis@gym.com',
      membresiaId: 1,
    });
    expect(creado.id).toBe(1);

    const lista = await listar.execute();
    expect(lista).toHaveLength(1);

    const encontrado = await obtener.execute(1);
    expect(encontrado.dni).toBe('71234567');
    await expect(obtener.execute(999)).rejects.toThrow();

    const editado = await actualizar.execute(1, { nombres: 'Luis Actualizado' });
    expect(editado.nombres).toBe('Luis Actualizado');
    await expect(actualizar.execute(999, {})).rejects.toThrow();

    const eliminado = await eliminar.execute(1);
    expect(eliminado).toBe(true);
  });
});

describe('Pruebas Unitarias - Casos de Uso de Clases y Reservas', () => {
  it('Debe crear/listar clases y validar todas las reglas al reservar cupo', async () => {
    const socioActivo = new Socio({ id: 1, dni: '71234567', nombres: 'Luis', apellidos: 'Díaz', email: 'l@g.com', membresiaId: 1, estado: 'ACTIVO' });
    const socioInactivo = new Socio({ id: 2, dni: '71234568', nombres: 'Ana', apellidos: 'Paz', email: 'a@g.com', membresiaId: 1, estado: 'INACTIVO' });
    const claseDisponible = new Clase({ id: 5, nombre: 'Spinning', cupoMaximo: 15, cuposDisponibles: 5 });
    const claseSinCupo = { id: 6, nombre: 'Yoga', tieneCupoDisponible: () => false };

    const mockReservaRepo = {
      createClase: jest.fn().mockResolvedValue({ id: 5, nombre: 'Spinning' }),
      findAllClases: jest.fn().mockResolvedValue([{ id: 5, nombre: 'Spinning' }]),
      findAllReservas: jest.fn().mockResolvedValue([{ id: 1, socioId: 1, claseId: 5 }]),
      findClaseById: jest.fn()
        .mockResolvedValueOnce(claseDisponible)
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(claseSinCupo),
      reservarCupoTransaction: jest.fn().mockResolvedValue({ id: 10, socioId: 1, claseId: 5, estado: 'CONFIRMADA' }),
    };

    const mockSocioRepo = {
      findById: jest.fn()
        .mockResolvedValueOnce(socioActivo)
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(socioInactivo)
        .mockResolvedValueOnce(socioActivo)
        .mockResolvedValueOnce(socioActivo),
    };

    const crearClase = new CrearClaseUseCase(mockReservaRepo);
    const listarClases = new ListarClasesUseCase(mockReservaRepo);
    const listarReservas = new ListarReservasUseCase(mockReservaRepo);
    const reservarCupo = new ReservarCupoUseCase(mockReservaRepo, mockSocioRepo);

    expect((await crearClase.execute({ nombre: 'Spinning' })).nombre).toBe('Spinning');
    expect(await listarClases.execute()).toHaveLength(1);
    expect(await listarReservas.execute()).toHaveLength(1);

    // 1. Reserva exitosa
    const reserva = await reservarCupo.execute({ socioId: 1, claseId: 5 });
    expect(reserva.estado).toBe('CONFIRMADA');

    // 2. Socio no existe (404)
    await expect(reservarCupo.execute({ socioId: 99, claseId: 5 })).rejects.toThrow('El socio especificado no existe');

    // 3. Socio inactivo (400)
    await expect(reservarCupo.execute({ socioId: 2, claseId: 5 })).rejects.toThrow(/no puede reservar clases/);

    // 4. Clase no existe (404)
    await expect(reservarCupo.execute({ socioId: 1, claseId: 99 })).rejects.toThrow('La clase especificada no existe');

    // 5. Clase sin cupos (400)
    await expect(reservarCupo.execute({ socioId: 1, claseId: 6 })).rejects.toThrow('No hay cupos disponibles para esta clase');
  });
});

describe('Pruebas Unitarias - SocioController', () => {
  it('Debe responder con códigos HTTP correctos (200, 201, 204) y delegar errores a next()', async () => {
    const controller = new SocioController({
      listarSociosUseCase: { execute: jest.fn().mockResolvedValue([{ id: 1 }]) },
      obtenerSocioUseCase: { execute: jest.fn().mockResolvedValue({ id: 1 }) },
      registrarSocioUseCase: { execute: jest.fn().mockResolvedValue({ id: 1 }) },
      actualizarSocioUseCase: { execute: jest.fn().mockResolvedValue({ id: 1 }) },
      eliminarSocioUseCase: { execute: jest.fn().mockResolvedValue(true) },
      socioRepository: { findAllMembresias: jest.fn().mockResolvedValue([{ id: 1, nombre: 'Mensual' }]) },
    });

    const createRes = () => {
      const res = {};
      res.status = jest.fn().mockReturnValue(res);
      res.json = jest.fn().mockReturnValue(res);
      res.send = jest.fn().mockReturnValue(res);
      return res;
    };
    const next = jest.fn();

    let res = createRes();
    await controller.listarMembresias({}, res, next);
    expect(res.status).toHaveBeenCalledWith(200);

    res = createRes();
    await controller.findAll({}, res, next);
    expect(res.status).toHaveBeenCalledWith(200);

    res = createRes();
    await controller.findById({ params: { id: '1' } }, res, next);
    expect(res.status).toHaveBeenCalledWith(200);

    res = createRes();
    await controller.create({ body: { nombres: 'Test' } }, res, next);
    expect(res.status).toHaveBeenCalledWith(201);

    res = createRes();
    await controller.update({ params: { id: '1' }, body: { nombres: 'Edit' } }, res, next);
    expect(res.status).toHaveBeenCalledWith(200);

    res = createRes();
    await controller.delete({ params: { id: '1' } }, res, next);
    expect(res.status).toHaveBeenCalledWith(204);

    // Probar delegación de error con next()
    controller.listarSociosUseCase.execute.mockRejectedValueOnce(new Error('DB Error'));
    await controller.findAll({}, createRes(), next);
    expect(next).toHaveBeenCalled();
  });
});
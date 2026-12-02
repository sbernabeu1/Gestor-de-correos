import { describe, test, expect, beforeEach } from "vitest";
import { ServidorCorreo } from "../src/servicios/ServidorCorreo";
import { Usuario } from "../src/servicios/Usuario";
import { Filtro } from "../src/filtros/Filtro";
import { esNoLeido } from "../src/filtros/Predicados";

describe("RF-08 Leidos y no leidos", () => {

    let servidor: ServidorCorreo;
    let ana: Usuario;
    let beto: Usuario;
    let primeroId: number;
    let segundoId: number;

    beforeEach(() => {
        servidor = new ServidorCorreo();
        ana = servidor.registrarUsuario("Ana Perez", "ana@gmail.com");
        beto = servidor.registrarUsuario("Beto Gomez", "beto@gmail.com");

        servidor.enviarNuevo("beto@gmail.com", "Primero", "Cuerpo", [ana.getContacto()]);
        servidor.enviarNuevo("beto@gmail.com", "Segundo", "Cuerpo", [ana.getContacto()]);
        [primeroId, segundoId] = ana.getBuzon().obtenerCorreos("entrada").map(correo => correo.getId()) as [number, number];
    });

    test("un correo recibido llega como no leido", () => {
        expect(ana.getBuzon().buscarCorreo(primeroId)?.getLeido()).toBe(false);
    });

    test("se puede marcar como leido y el estado se mantiene al consultarlo", () => {
        ana.getBuzon().marcarComoLeido(primeroId);

        expect(ana.getBuzon().buscarCorreo(primeroId)?.getLeido()).toBe(true);
        expect(ana.getBuzon().obtenerCorreos("entrada")[0]?.getLeido()).toBe(true);
    });

    test("se puede volver a marcar como no leido", () => {
        ana.getBuzon().marcarComoLeido(primeroId);
        ana.getBuzon().marcarComoNoLeido(primeroId);

        expect(ana.getBuzon().buscarCorreo(primeroId)?.getLeido()).toBe(false);
    });

    test("se obtienen los no leidos de una bandeja", () => {
        ana.getBuzon().marcarComoLeido(primeroId);

        expect(ana.getBuzon().obtenerNoLeidos("entrada").map(c => c.getAsunto())).toEqual(["Segundo"]);
        expect(ana.getBuzon().obtenerNoLeidos("borradores")).toEqual([]);
    });

    test("que el destinatario lea el correo no cambia el estado del enviado", () => {
        ana.getBuzon().marcarComoLeido(primeroId);

        expect(beto.getBuzon().obtenerCorreos("enviados").every(correo => !correo.getLeido())).toBe(true);
    });

    test("el cambio de estado se refleja enseguida en los filtros", () => {
        const noLeidos = new Filtro("No leidos", esNoLeido);
        const entrada = ana.getBuzon().obtenerBandeja("entrada");

        expect(noLeidos.aplicar(entrada)).toHaveLength(2);

        ana.getBuzon().marcarComoLeido(segundoId);
        expect(noLeidos.aplicar(entrada).map(c => c.getAsunto())).toEqual(["Primero"]);

        ana.getBuzon().marcarComoNoLeido(segundoId);
        expect(noLeidos.aplicar(entrada)).toHaveLength(2);
    });

    test("no se puede marcar un correo que no existe", () => {
        expect(() => ana.getBuzon().marcarComoLeido(999)).toThrow("El correo no existe.");
    });
});

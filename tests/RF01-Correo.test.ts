import { describe, test, expect, beforeEach } from "vitest";
import { ServidorCorreo } from "../src/servicios/ServidorCorreo";
import { Contacto } from "../src/modelo/Contacto";
import { Correo } from "../src/modelo/Correo";

describe("RF-01 Creacion de correos", () => {

    let servidor: ServidorCorreo;
    let ana: Contacto;
    let beto: Contacto;
    let carla: Contacto;

    beforeEach(() => {
        servidor = new ServidorCorreo();
        ana = servidor.registrarUsuario("Ana Perez", "ana@ucp.edu.ar").getContacto();
        beto = servidor.registrarUsuario("Beto Gomez", "beto@gmail.com").getContacto();
        carla = servidor.registrarUsuario("Carla Diaz", "carla@gmail.com").getContacto();
    });

    test("un correo guarda todos sus datos", () => {
        const correo = servidor.redactar("ana@ucp.edu.ar", "Examen", "El martes es el examen", [beto, carla]);

        expect(correo.getId()).toBeGreaterThan(0);
        expect(correo.getAsunto()).toBe("Examen");
        expect(correo.getCuerpo()).toBe("El martes es el examen");
        expect(correo.getRemitente()).toBe(ana);
        expect(correo.getDestinatarios()).toEqual([beto, carla]);
        expect(correo.getLeido()).toBe(false);
        expect(correo.getFavorito()).toBe(false);
    });

    test("se pueden crear varios correos con distintos remitentes y destinatarios", () => {
        const primero = servidor.redactar("ana@ucp.edu.ar", "Hola", "Cuerpo", [beto]);
        const segundo = servidor.redactar("beto@gmail.com", "Chau", "Cuerpo", [ana, carla]);

        expect(primero.getRemitente()).toBe(ana);
        expect(segundo.getRemitente()).toBe(beto);
        expect(primero.getDestinatarios()).toEqual([beto]);
        expect(segundo.getDestinatarios()).toEqual([ana, carla]);
    });

    test("cada correo tiene un id distinto", () => {
        const primero = servidor.redactar("ana@ucp.edu.ar", "Uno");
        const segundo = servidor.redactar("ana@ucp.edu.ar", "Dos");
        const tercero = servidor.redactar("beto@gmail.com", "Tres");

        const ids = [primero.getId(), segundo.getId(), tercero.getId()];
        expect(new Set(ids).size).toBe(3);
    });

    test("no se puede crear un correo con un id invalido", () => {
        expect(() => new Correo(0, ana)).toThrow("El id del correo debe ser un numero entero positivo.");
        expect(() => new Correo(-3, ana)).toThrow("El id del correo debe ser un numero entero positivo.");
        expect(() => new Correo(1.5, ana)).toThrow("El id del correo debe ser un numero entero positivo.");
    });

    test("no se puede crear un contacto con email invalido o sin nombre", () => {
        expect(() => new Contacto("Ana", "ana.gmail.com")).toThrow("El email no es valido.");
        expect(() => new Contacto("   ", "ana@gmail.com")).toThrow("El nombre completo es obligatorio.");
    });

    test("modificar la lista que devuelve getDestinatarios no cambia el correo", () => {
        const correo = servidor.redactar("ana@ucp.edu.ar", "Hola", "Cuerpo", [beto]);

        const lista = correo.getDestinatarios();
        lista.push(carla);

        expect(correo.getDestinatarios()).toEqual([beto]);
    });

    test("modificar la lista original despues de crear el correo no cambia el correo", () => {
        const destinatarios = [beto];
        const correo = servidor.redactar("ana@ucp.edu.ar", "Hola", "Cuerpo", destinatarios);

        destinatarios.push(carla);

        expect(correo.getDestinatarios()).toEqual([beto]);
    });

    test("un destinatario repetido se guarda una sola vez", () => {
        const correo = servidor.redactar("ana@ucp.edu.ar", "Hola", "Cuerpo", [beto, beto, carla]);

        expect(correo.getDestinatarios()).toEqual([beto, carla]);
    });
});

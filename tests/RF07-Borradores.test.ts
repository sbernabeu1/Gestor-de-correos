import { describe, test, expect, beforeEach } from "vitest";
import { ServidorCorreo } from "../src/servicios/ServidorCorreo";
import { Usuario } from "../src/servicios/Usuario";

describe("RF-07 Borradores", () => {

    let servidor: ServidorCorreo;
    let ana: Usuario;
    let beto: Usuario;

    beforeEach(() => {
        servidor = new ServidorCorreo();
        ana = servidor.registrarUsuario("Ana Perez", "ana@gmail.com");
        beto = servidor.registrarUsuario("Beto Gomez", "beto@gmail.com");
    });

    test("al empezar a redactar se registra un borrador aunque este vacio", () => {
        const borrador = servidor.redactar("ana@gmail.com");

        expect(ana.getBuzon().obtenerCorreos("borradores")).toEqual([borrador]);
        expect(borrador.getAsunto()).toBe("");
        expect(borrador.getDestinatarios()).toEqual([]);
    });

    test("los cambios hechos con el gestor se guardan en el borrador", () => {
        const borrador = servidor.redactar("ana@gmail.com");

        servidor.editarBorrador("ana@gmail.com", borrador.getId(), { asunto: "Hola" });
        servidor.editarBorrador("ana@gmail.com", borrador.getId(), { cuerpo: "Como estas?" });
        servidor.editarBorrador("ana@gmail.com", borrador.getId(), { destinatarios: [beto.getContacto()] });

        const guardado = ana.getBuzon().obtenerBorrador(borrador.getId());
        expect(guardado.getAsunto()).toBe("Hola");
        expect(guardado.getCuerpo()).toBe("Como estas?");
        expect(guardado.getDestinatarios()).toEqual([beto.getContacto()]);
    });

    test("editar solo un campo no borra los demas", () => {
        const borrador = servidor.redactar("ana@gmail.com", "Asunto", "Cuerpo", [beto.getContacto()]);

        servidor.editarBorrador("ana@gmail.com", borrador.getId(), { cuerpo: "Cuerpo nuevo" });

        expect(borrador.getAsunto()).toBe("Asunto");
        expect(borrador.getCuerpo()).toBe("Cuerpo nuevo");
        expect(borrador.getDestinatarios()).toEqual([beto.getContacto()]);
    });

    test("se puede recuperar un borrador existente y seguir editandolo", () => {
        const primero = servidor.redactar("ana@gmail.com", "Primero");
        servidor.redactar("ana@gmail.com", "Segundo");

        const recuperado = ana.getBuzon().obtenerBorrador(primero.getId());
        servidor.editarBorrador("ana@gmail.com", recuperado.getId(), { asunto: "Primero corregido" });

        expect(ana.getBuzon().obtenerCorreos("borradores").map(c => c.getAsunto())).toEqual(["Primero corregido", "Segundo"]);
    });

    test("no se puede recuperar ni editar un borrador que no existe", () => {
        expect(() => ana.getBuzon().obtenerBorrador(999)).toThrow("El borrador no existe.");
        expect(() => servidor.editarBorrador("ana@gmail.com", 999, { asunto: "x" })).toThrow("El borrador no existe.");
    });

    test("un correo ya enviado no se puede editar como borrador", () => {
        const enviado = servidor.enviarNuevo("ana@gmail.com", "Hola", "Cuerpo", [beto.getContacto()]);

        expect(() => servidor.editarBorrador("ana@gmail.com", enviado.getId(), { asunto: "Cambio" })).toThrow("El borrador no existe.");
        expect(enviado.getAsunto()).toBe("Hola");
    });

    test("al enviar un borrador valido pasa a enviados y llega al destinatario", () => {
        const borrador = servidor.redactar("ana@gmail.com");
        servidor.editarBorrador("ana@gmail.com", borrador.getId(), { asunto: "Listo", destinatarios: [beto.getContacto()] });

        servidor.enviar("ana@gmail.com", borrador.getId());

        expect(ana.getBuzon().obtenerCorreos("borradores")).toEqual([]);
        expect(ana.getBuzon().obtenerCorreos("enviados")).toEqual([borrador]);
        expect(beto.getBuzon().obtenerCorreos("entrada").map(c => c.getAsunto())).toEqual(["Listo"]);
    });

    test("un borrador invalido no se envia y despues de completarlo si", () => {
        const borrador = servidor.redactar("ana@gmail.com", "Sin destinatarios");

        expect(() => servidor.enviar("ana@gmail.com", borrador.getId())).toThrow("Debe haber al menos un destinatario para enviar.");
        expect(ana.getBuzon().obtenerCorreos("borradores")).toEqual([borrador]);

        servidor.editarBorrador("ana@gmail.com", borrador.getId(), { destinatarios: [beto.getContacto()] });
        servidor.enviar("ana@gmail.com", borrador.getId());

        expect(ana.getBuzon().obtenerCorreos("enviados")).toEqual([borrador]);
        expect(beto.getBuzon().obtenerCorreos("entrada")).toHaveLength(1);
    });
});

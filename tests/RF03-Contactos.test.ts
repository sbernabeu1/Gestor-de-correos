import { describe, test, expect, beforeEach } from "vitest";
import { ServidorCorreo } from "../src/servicios/ServidorCorreo";
import { Usuario } from "../src/servicios/Usuario";
import { Agenda } from "../src/servicios/Agenda";
import { Contacto } from "../src/modelo/Contacto";

describe("RF-03 Gestion de contactos", () => {

    let agenda: Agenda;

    beforeEach(() => {
        agenda = new Agenda();
    });

    test("se puede agregar y consultar un contacto", () => {
        agenda.agregarContacto(new Contacto("Beto Gomez", "beto@gmail.com"));

        const encontrado = agenda.buscarContacto("beto@gmail.com");
        expect(encontrado?.getNombreCompleto()).toBe("Beto Gomez");
        expect(agenda.obtenerContactos()).toHaveLength(1);
    });

    test("la busqueda por email no distingue mayusculas", () => {
        agenda.agregarContacto(new Contacto("Beto Gomez", "Beto@Gmail.com"));

        expect(agenda.buscarContacto("BETO@gmail.com")?.getEmail()).toBe("beto@gmail.com");
    });

    test("buscar un contacto que no existe devuelve undefined", () => {
        expect(agenda.buscarContacto("nadie@gmail.com")).toBeUndefined();
    });

    test("no se puede crear un contacto con email mal escrito", () => {
        expect(() => new Contacto("Beto", "beto@gmail")).toThrow("El email no es valido.");
        expect(() => new Contacto("Beto", "beto gomez@gmail.com")).toThrow("El email no es valido.");
    });

    test("no se pueden agregar dos contactos con el mismo email", () => {
        agenda.agregarContacto(new Contacto("Beto Gomez", "beto@gmail.com"));

        expect(() => agenda.agregarContacto(new Contacto("Otro Beto", "BETO@gmail.com")))
            .toThrow("Ya existe un contacto con ese email.");
        expect(agenda.obtenerContactos()).toHaveLength(1);
    });

    test("se puede modificar un contacto", () => {
        agenda.agregarContacto(new Contacto("Beto Gomez", "beto@gmail.com"));

        agenda.modificarContacto("beto@gmail.com", "Roberto Gomez", "roberto@gmail.com");

        expect(agenda.buscarContacto("beto@gmail.com")).toBeUndefined();
        expect(agenda.buscarContacto("roberto@gmail.com")?.getNombreCompleto()).toBe("Roberto Gomez");
        expect(agenda.obtenerContactos()).toHaveLength(1);
    });

    test("se puede cambiar solo el nombre manteniendo el mismo email", () => {
        agenda.agregarContacto(new Contacto("Beto Gomez", "beto@gmail.com"));

        agenda.modificarContacto("beto@gmail.com", "Beto G.", "beto@gmail.com");

        expect(agenda.buscarContacto("beto@gmail.com")?.getNombreCompleto()).toBe("Beto G.");
    });

    test("no se puede modificar un contacto al email de otro contacto", () => {
        agenda.agregarContacto(new Contacto("Beto Gomez", "beto@gmail.com"));
        agenda.agregarContacto(new Contacto("Carla Diaz", "carla@gmail.com"));

        expect(() => agenda.modificarContacto("beto@gmail.com", "Beto", "carla@gmail.com"))
            .toThrow("Ya existe un contacto con ese email.");
    });

    test("no se puede modificar ni eliminar un contacto que no existe", () => {
        expect(() => agenda.modificarContacto("nadie@gmail.com", "Nadie", "nadie@gmail.com")).toThrow("El contacto no existe.");
        expect(() => agenda.eliminarContacto("nadie@gmail.com")).toThrow("El contacto no existe.");
    });

    test("se puede eliminar un contacto", () => {
        agenda.agregarContacto(new Contacto("Beto Gomez", "beto@gmail.com"));

        agenda.eliminarContacto("beto@gmail.com");

        expect(agenda.obtenerContactos()).toHaveLength(0);
    });

    test("la lista que devuelve la agenda es una copia", () => {
        agenda.agregarContacto(new Contacto("Beto Gomez", "beto@gmail.com"));

        agenda.obtenerContactos().push(new Contacto("Intruso", "intruso@gmail.com"));

        expect(agenda.obtenerContactos()).toHaveLength(1);
    });

    test("eliminar o modificar un contacto no borra ni cambia los correos historicos", () => {
        const servidor = new ServidorCorreo();
        const ana: Usuario = servidor.registrarUsuario("Ana Perez", "ana@ucp.edu.ar");
        servidor.registrarUsuario("Beto Gomez", "beto@gmail.com");

        const agendaDeAna = ana.getAgenda();
        agendaDeAna.agregarContacto(new Contacto("Beto Gomez", "beto@gmail.com"));
        const beto = agendaDeAna.buscarContacto("beto@gmail.com")!;

        servidor.enviarNuevo("ana@ucp.edu.ar", "Hola", "Cuerpo", [beto]);
        agendaDeAna.modificarContacto("beto@gmail.com", "Beto Cambiado", "beto.nuevo@gmail.com");
        agendaDeAna.eliminarContacto("beto.nuevo@gmail.com");

        const enviados = ana.getBuzon().obtenerCorreos("enviados");
        expect(agendaDeAna.obtenerContactos()).toHaveLength(0);
        expect(enviados).toHaveLength(1);
        expect(enviados[0]?.getDestinatarios()[0]?.getEmail()).toBe("beto@gmail.com");
        expect(enviados[0]?.getDestinatarios()[0]?.getNombreCompleto()).toBe("Beto Gomez");
        expect(servidor.obtenerUsuario("beto@gmail.com").getBuzon().obtenerCorreos("entrada")).toHaveLength(1);
    });
});

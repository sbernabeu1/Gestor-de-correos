import { describe, test, expect, beforeEach } from "vitest";
import { ServidorCorreo } from "../src/servicios/ServidorCorreo";
import { Usuario } from "../src/servicios/Usuario";

describe("RF-04 Busqueda de correos en la bandeja de entrada", () => {

    let servidor: ServidorCorreo;
    let ana: Usuario;
    let beto: Usuario;
    let profe: Usuario;
    let carla: Usuario;

    beforeEach(() => {
        servidor = new ServidorCorreo();
        ana = servidor.registrarUsuario("Ana Perez", "ana@gmail.com");
        beto = servidor.registrarUsuario("Beto Gomez", "beto@gmail.com");
        profe = servidor.registrarUsuario("Laura Profesora", "laura@ucp.edu.ar");
        carla = servidor.registrarUsuario("Carla Diaz", "carla@hotmail.com");

        servidor.enviarNuevo("laura@ucp.edu.ar", "Examen final", "Traer apuntes", [ana.getContacto()]);
        servidor.enviarNuevo("beto@gmail.com", "Partido", "El sabado jugamos al futbol", [ana.getContacto(), carla.getContacto()]);
        servidor.enviarNuevo("carla@hotmail.com", "Fotos", "Te mando las fotos del viaje", [ana.getContacto()]);
    });

    const asuntos = (usuario: Usuario, texto: string): string[] =>
        usuario.getBuzon().buscarEnEntrada(texto).map(correo => correo.getAsunto());

    test("encuentra por asunto", () => {
        expect(asuntos(ana, "examen")).toEqual(["Examen final"]);
    });

    test("encuentra por cuerpo", () => {
        expect(asuntos(ana, "futbol")).toEqual(["Partido"]);
    });

    test("encuentra por nombre del remitente", () => {
        expect(asuntos(ana, "laura")).toEqual(["Examen final"]);
    });

    test("encuentra por email del remitente", () => {
        expect(asuntos(ana, "beto@gmail")).toEqual(["Partido"]);
    });

    test("encuentra por nombre o email de cualquier destinatario", () => {
        expect(asuntos(ana, "carla diaz")).toEqual(["Partido", "Fotos"]);
        expect(asuntos(ana, "carla@hotmail")).toEqual(["Partido", "Fotos"]);
    });

    test("no distingue mayusculas de minusculas", () => {
        expect(asuntos(ana, "EXAMEN")).toEqual(["Examen final"]);
        expect(asuntos(ana, "FoToS")).toEqual(["Fotos"]);
    });

    test("acepta coincidencias parciales", () => {
        expect(asuntos(ana, "fin")).toEqual(["Examen final"]);
    });

    test("un correo aparece una sola vez aunque coincida en varios campos", () => {
        expect(asuntos(ana, "fotos")).toEqual(["Fotos"]);
        expect(ana.getBuzon().buscarEnEntrada("a")).toHaveLength(3);
    });

    test("devuelve una lista vacia si no hay coincidencias", () => {
        expect(ana.getBuzon().buscarEnEntrada("vacaciones")).toEqual([]);
    });

    test("la busqueda no modifica los correos ni la bandeja", () => {
        const antes = ana.getBuzon().obtenerCorreos("entrada");

        ana.getBuzon().buscarEnEntrada("examen");

        const despues = ana.getBuzon().obtenerCorreos("entrada");
        expect(despues).toEqual(antes);
        expect(despues.map(correo => correo.getAsunto())).toEqual(["Examen final", "Partido", "Fotos"]);
        expect(despues.every(correo => !correo.getLeido())).toBe(true);
    });

    test("buscar en una bandeja de entrada vacia devuelve una lista vacia", () => {
        expect(profe.getBuzon().buscarEnEntrada("examen")).toEqual([]);
    });

    test("solo busca en la bandeja de entrada, no en enviados", () => {
        expect(profe.getBuzon().obtenerCorreos("enviados")).toHaveLength(1);
        expect(profe.getBuzon().buscarEnEntrada("examen")).toEqual([]);
        expect(beto.getBuzon().buscarEnEntrada("partido")).toEqual([]);
    });
});

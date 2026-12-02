import { describe, test, expect, beforeEach } from "vitest";
import { ServidorCorreo } from "../src/servicios/ServidorCorreo";
import { Usuario } from "../src/servicios/Usuario";
import { obtenerAsuntos, filtrarCorreos, contarNoLeidos, contarPorRemitente } from "../src/servicios/Estadisticas";
import { remitenteDelDominio } from "../src/filtros/Predicados";

describe("RF-10 Procesamiento funcional y estadisticas", () => {

    let servidor: ServidorCorreo;
    let ana: Usuario;

    beforeEach(() => {
        servidor = new ServidorCorreo();
        ana = servidor.registrarUsuario("Ana Perez", "ana@gmail.com");
        servidor.registrarUsuario("Laura", "laura@ucp.edu.ar");
        servidor.registrarUsuario("Beto", "beto@gmail.com");

        servidor.enviarNuevo("laura@ucp.edu.ar", "Examen", "Cuerpo", [ana.getContacto()]);
        servidor.enviarNuevo("beto@gmail.com", "Partido", "Cuerpo", [ana.getContacto()]);
        servidor.enviarNuevo("laura@ucp.edu.ar", "Notas", "Cuerpo", [ana.getContacto()]);
    });

    test("map: obtiene la lista de asuntos de una bandeja", () => {
        expect(obtenerAsuntos(ana.getBuzon().obtenerBandeja("entrada"))).toEqual(["Examen", "Partido", "Notas"]);
    });

    test("filter: obtiene los correos que cumplen una condicion", () => {
        const deLaUcp = filtrarCorreos(ana.getBuzon().obtenerBandeja("entrada"), remitenteDelDominio("ucp.edu.ar"));

        expect(deLaUcp.map(c => c.getAsunto())).toEqual(["Examen", "Notas"]);
    });

    test("reduce: cuenta los no leidos", () => {
        const entrada = ana.getBuzon().obtenerBandeja("entrada");
        expect(contarNoLeidos(entrada)).toBe(3);

        ana.getBuzon().marcarComoLeido(entrada.obtenerCorreos()[0]!.getId());
        expect(contarNoLeidos(entrada)).toBe(2);
    });

    test("reduce: cuenta correos por remitente", () => {
        expect(contarPorRemitente(ana.getBuzon().obtenerBandeja("entrada"))).toEqual({
            "laura@ucp.edu.ar": 2,
            "beto@gmail.com": 1
        });
    });

    test("sobre una bandeja vacia devuelven resultados vacios", () => {
        const vacia = ana.getBuzon().obtenerBandeja("eliminados");

        expect(obtenerAsuntos(vacia)).toEqual([]);
        expect(filtrarCorreos(vacia, remitenteDelDominio("ucp.edu.ar"))).toEqual([]);
        expect(contarNoLeidos(vacia)).toBe(0);
        expect(contarPorRemitente(vacia)).toEqual({});
    });

    test("las operaciones no modifican la bandeja", () => {
        const entrada = ana.getBuzon().obtenerBandeja("entrada");
        const antes = entrada.obtenerCorreos();

        obtenerAsuntos(entrada);
        filtrarCorreos(entrada, remitenteDelDominio("ucp.edu.ar"));
        contarNoLeidos(entrada);
        contarPorRemitente(entrada);

        expect(entrada.obtenerCorreos()).toEqual(antes);
    });
});

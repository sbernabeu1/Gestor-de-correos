import { describe, test, expect, beforeEach } from "vitest";
import { ServidorCorreo } from "../src/servicios/ServidorCorreo";
import { Usuario } from "../src/servicios/Usuario";
import { Filtro } from "../src/filtros/Filtro";
import { Correo } from "../src/modelo/Correo";
import {
    combinarAND,
    combinarOR,
    combinarNOT,
    asuntoContiene,
    esNoLeido,
    esFavorito,
    remitenteDelDominio
} from "../src/filtros/Predicados";
import {
    correosUcp,
    academicosImportantes,
    pendientesDeRevision,
    personalesPrioritarios,
    paraSeguimiento
} from "../src/filtros/FiltrosPredefinidos";

describe("RF-05 Filtros personalizados", () => {

    let servidor: ServidorCorreo;
    let ana: Usuario;

    const asuntosDe = (correos: Correo[]): string[] => correos.map(correo => correo.getAsunto());

    const idDe = (asunto: string): number => {
        const correo = ana.getBuzon().obtenerCorreos("entrada").find(c => c.getAsunto() === asunto);
        return correo!.getId();
    };

    beforeEach(() => {
        servidor = new ServidorCorreo();
        ana = servidor.registrarUsuario("Ana Perez", "ana@gmail.com");
        servidor.registrarUsuario("Laura Profesora", "laura@ucp.edu.ar");
        servidor.registrarUsuario("Mama", "mama@gmail.com");
        servidor.registrarUsuario("Jefe", "jefe@empresa.com");

        const paraAna = [ana.getContacto()];
        servidor.enviarNuevo("laura@ucp.edu.ar", "Examen parcial", "Estudien", paraAna);
        servidor.enviarNuevo("laura@ucp.edu.ar", "Aviso", "Entrega del TP el lunes", paraAna);
        servidor.enviarNuevo("mama@gmail.com", "Cena", "Venis el domingo?", paraAna);
        servidor.enviarNuevo("jefe@empresa.com", "Proyecto nuevo", "Hay que arrancar", paraAna);
        servidor.enviarNuevo("jefe@empresa.com", "Reunion semanal", "Martes 9hs", paraAna);
        servidor.enviarNuevo("jefe@empresa.com", "Examen medico", "Turno el viernes", paraAna);
    });

    test("se pueden registrar hasta cinco filtros", () => {
        const filtros = ana.getFiltros();

        filtros.agregarFiltro(new Filtro("UCP", correosUcp));
        filtros.agregarFiltro(new Filtro("Academicos", academicosImportantes));
        filtros.agregarFiltro(new Filtro("Pendientes", pendientesDeRevision));
        filtros.agregarFiltro(new Filtro("Mama", personalesPrioritarios("mama@gmail.com")));
        filtros.agregarFiltro(new Filtro("Seguimiento", paraSeguimiento));

        expect(filtros.obtenerFiltros()).toHaveLength(5);
    });

    test("no se puede registrar un sexto filtro", () => {
        const filtros = ana.getFiltros();
        ["Uno", "Dos", "Tres", "Cuatro", "Cinco"].forEach(nombre => filtros.agregarFiltro(new Filtro(nombre, esNoLeido)));

        expect(() => filtros.agregarFiltro(new Filtro("Seis", esNoLeido))).toThrow("No se pueden registrar mas de cinco filtros.");
        expect(filtros.obtenerFiltros()).toHaveLength(5);
    });

    test("no se pueden registrar dos filtros con el mismo nombre ni un filtro sin nombre", () => {
        ana.getFiltros().agregarFiltro(new Filtro("UCP", correosUcp));

        expect(() => ana.getFiltros().agregarFiltro(new Filtro("UCP", esNoLeido))).toThrow("Ya existe un filtro con ese nombre.");
        expect(() => new Filtro("  ", esNoLeido)).toThrow("El nombre del filtro es obligatorio.");
    });

    test("al eliminar un filtro se libera un lugar", () => {
        const filtros = ana.getFiltros();
        ["Uno", "Dos", "Tres", "Cuatro", "Cinco"].forEach(nombre => filtros.agregarFiltro(new Filtro(nombre, esNoLeido)));

        filtros.eliminarFiltro("Tres");
        filtros.agregarFiltro(new Filtro("Seis", esNoLeido));

        expect(filtros.obtenerFiltros().map(f => f.getNombre())).toEqual(["Uno", "Dos", "Cuatro", "Cinco", "Seis"]);
    });

    test("aplicar un filtro que no existe lanza error", () => {
        expect(() => ana.getFiltros().aplicarFiltro("Nada", ana.getBuzon().obtenerBandeja("entrada"))).toThrow("El filtro no existe.");
    });

    test("filtro simple: correos de la UCP", () => {
        const resultado = new Filtro("UCP", correosUcp).aplicar(ana.getBuzon().obtenerBandeja("entrada"));

        expect(asuntosDe(resultado)).toEqual(["Examen parcial", "Aviso"]);
    });

    test("filtro complejo: academicos importantes (dominio AND asunto)", () => {
        const resultado = new Filtro("Academicos", academicosImportantes).aplicar(ana.getBuzon().obtenerBandeja("entrada"));

        expect(asuntosDe(resultado)).toEqual(["Examen parcial"]);
    });

    test("filtro complejo: pendientes de revision (no leido AND cuerpo)", () => {
        const filtro = new Filtro("Pendientes", pendientesDeRevision);
        const entrada = ana.getBuzon().obtenerBandeja("entrada");

        expect(asuntosDe(filtro.aplicar(entrada))).toEqual(["Aviso"]);

        ana.getBuzon().marcarComoLeido(idDe("Aviso"));

        expect(filtro.aplicar(entrada)).toEqual([]);
    });

    test("filtro complejo: personales prioritarios (favorito AND remitente)", () => {
        ana.getBuzon().marcarComoFavorito(idDe("Cena"));
        ana.getBuzon().marcarComoFavorito(idDe("Proyecto nuevo"));

        const resultado = new Filtro("Mama", personalesPrioritarios("mama@gmail.com")).aplicar(ana.getBuzon().obtenerBandeja("entrada"));

        expect(asuntosDe(resultado)).toEqual(["Cena"]);
    });

    test("filtro complejo: para seguimiento ((Proyecto OR Reunion) AND NOT leido)", () => {
        const filtro = new Filtro("Seguimiento", paraSeguimiento);
        const entrada = ana.getBuzon().obtenerBandeja("entrada");

        expect(asuntosDe(filtro.aplicar(entrada))).toEqual(["Proyecto nuevo", "Reunion semanal"]);

        ana.getBuzon().marcarComoLeido(idDe("Reunion semanal"));

        expect(asuntosDe(filtro.aplicar(entrada))).toEqual(["Proyecto nuevo"]);
    });

    test("AND, OR y NOT evaluan correctamente", () => {
        const entrada = ana.getBuzon().obtenerBandeja("entrada");
        const examen = asuntoContiene("Examen");
        const ucp = remitenteDelDominio("ucp.edu.ar");

        expect(asuntosDe(new Filtro("and", combinarAND(examen, ucp)).aplicar(entrada))).toEqual(["Examen parcial"]);
        expect(asuntosDe(new Filtro("or", combinarOR(examen, ucp)).aplicar(entrada))).toEqual(["Examen parcial", "Aviso", "Examen medico"]);
        expect(asuntosDe(new Filtro("not", combinarNOT(ucp)).aplicar(entrada))).toEqual(["Cena", "Proyecto nuevo", "Reunion semanal", "Examen medico"]);
    });

    test("se reutilizan predicados existentes para armar un filtro nuevo", () => {
        const examenesFueraDeLaUcp = combinarAND(asuntoContiene("Examen"), combinarNOT(correosUcp));

        const resultado = new Filtro("Examenes externos", examenesFueraDeLaUcp).aplicar(ana.getBuzon().obtenerBandeja("entrada"));

        expect(asuntosDe(resultado)).toEqual(["Examen medico"]);
    });

    test("el mismo filtro se aplica sobre distintas bandejas", () => {
        const laura = servidor.obtenerUsuario("laura@ucp.edu.ar");
        const filtro = new Filtro("Examenes", asuntoContiene("Examen"));

        expect(asuntosDe(filtro.aplicar(ana.getBuzon().obtenerBandeja("entrada")))).toEqual(["Examen parcial", "Examen medico"]);
        expect(asuntosDe(filtro.aplicar(laura.getBuzon().obtenerBandeja("enviados")))).toEqual(["Examen parcial"]);

        ana.getBuzon().marcarComoFavorito(idDe("Examen medico"));
        expect(asuntosDe(filtro.aplicar(ana.getBuzon().obtenerFavoritos()))).toEqual(["Examen medico"]);
    });

    test("un filtro registrado se reutiliza en distintas consultas", () => {
        const filtros = ana.getFiltros();
        filtros.agregarFiltro(new Filtro("No leidos", esNoLeido));
        const entrada = ana.getBuzon().obtenerBandeja("entrada");

        expect(filtros.aplicarFiltro("No leidos", entrada)).toHaveLength(6);

        ana.getBuzon().marcarComoLeido(idDe("Cena"));
        expect(filtros.aplicarFiltro("No leidos", entrada)).toHaveLength(5);

        servidor.enviarNuevo("mama@gmail.com", "Otra", "Otra mas", [ana.getContacto()]);
        expect(filtros.aplicarFiltro("No leidos", entrada)).toHaveLength(6);
    });

    test("aplicar un filtro no modifica los correos ni la bandeja", () => {
        const entrada = ana.getBuzon().obtenerBandeja("entrada");
        const antes = entrada.obtenerCorreos();

        new Filtro("Combinado", combinarAND(esFavorito, combinarNOT(esNoLeido))).aplicar(entrada);
        new Filtro("UCP", correosUcp).aplicar(entrada);

        expect(entrada.obtenerCorreos()).toEqual(antes);
        expect(entrada.obtenerCorreos().every(correo => !correo.getLeido() && !correo.getFavorito())).toBe(true);
    });
});

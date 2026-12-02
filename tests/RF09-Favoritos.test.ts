import { describe, test, expect, beforeEach } from "vitest";
import { ServidorCorreo } from "../src/servicios/ServidorCorreo";
import { Usuario } from "../src/servicios/Usuario";
import { Buzon } from "../src/modelo/Buzon";
import { Filtro } from "../src/filtros/Filtro";
import { combinarAND, esNoLeido, asuntoContiene } from "../src/filtros/Predicados";

describe("RF-09 Favoritos", () => {

    let servidor: ServidorCorreo;
    let ana: Usuario;
    let beto: Usuario;
    let buzon: Buzon;
    let recibidoId: number;
    let enviadoId: number;
    let borradorId: number;

    const asuntosFavoritos = (): string[] =>
        buzon.obtenerFavoritos().obtenerCorreos().map(correo => correo.getAsunto());

    beforeEach(() => {
        servidor = new ServidorCorreo();
        ana = servidor.registrarUsuario("Ana Perez", "ana@gmail.com");
        beto = servidor.registrarUsuario("Beto Gomez", "beto@gmail.com");
        buzon = ana.getBuzon();

        servidor.enviarNuevo("beto@gmail.com", "Proyecto recibido", "Cuerpo", [ana.getContacto()]);
        recibidoId = buzon.obtenerCorreos("entrada")[0]!.getId();
        enviadoId = servidor.enviarNuevo("ana@gmail.com", "Proyecto enviado", "Cuerpo", [beto.getContacto()]).getId();
        borradorId = servidor.redactar("ana@gmail.com", "Borrador").getId();
    });

    test("se puede marcar y desmarcar un favorito", () => {
        buzon.marcarComoFavorito(recibidoId);
        expect(buzon.buscarCorreo(recibidoId)?.getFavorito()).toBe(true);

        buzon.desmarcarFavorito(recibidoId);
        expect(buzon.buscarCorreo(recibidoId)?.getFavorito()).toBe(false);
    });

    test("la vista de favoritos junta correos de distintas bandejas", () => {
        buzon.marcarComoFavorito(recibidoId);
        buzon.marcarComoFavorito(enviadoId);
        buzon.marcarComoFavorito(borradorId);

        expect(asuntosFavoritos()).toEqual(["Proyecto recibido", "Proyecto enviado", "Borrador"]);
    });

    test("marcar como favorito no mueve el correo de su bandeja", () => {
        buzon.marcarComoFavorito(recibidoId);

        expect(buzon.ubicacionDe(recibidoId)).toBe("entrada");
        expect(buzon.obtenerCorreos("entrada")).toHaveLength(1);
    });

    test("marcar dos veces no genera duplicados en favoritos", () => {
        buzon.marcarComoFavorito(recibidoId);
        buzon.marcarComoFavorito(recibidoId);

        expect(asuntosFavoritos()).toEqual(["Proyecto recibido"]);
    });

    test("la vista se actualiza sola al marcar o desmarcar", () => {
        const vista = buzon.obtenerFavoritos();
        expect(vista.obtenerCorreos()).toEqual([]);

        buzon.marcarComoFavorito(enviadoId);
        expect(vista.obtenerCorreos()).toHaveLength(1);

        buzon.desmarcarFavorito(enviadoId);
        expect(vista.obtenerCorreos()).toHaveLength(0);
    });

    test("un favorito eliminado no aparece y al restaurarlo vuelve con su marca", () => {
        buzon.marcarComoFavorito(recibidoId);

        buzon.eliminar(recibidoId);
        expect(asuntosFavoritos()).toEqual([]);
        expect(buzon.obtenerCorreos("eliminados")[0]?.getFavorito()).toBe(true);

        buzon.restaurar(recibidoId);
        expect(asuntosFavoritos()).toEqual(["Proyecto recibido"]);
    });

    test("se pueden combinar filtros dentro de los favoritos", () => {
        buzon.marcarComoFavorito(recibidoId);
        buzon.marcarComoFavorito(enviadoId);
        buzon.marcarComoFavorito(borradorId);
        buzon.marcarComoLeido(enviadoId);

        const filtro = new Filtro("Proyectos sin leer", combinarAND(asuntoContiene("Proyecto"), esNoLeido));
        ana.getFiltros().agregarFiltro(filtro);

        const resultado = ana.getFiltros().aplicarFiltro("Proyectos sin leer", buzon.obtenerFavoritos());
        expect(resultado.map(c => c.getAsunto())).toEqual(["Proyecto recibido"]);
    });

    test("el favorito de un usuario no afecta la copia de otro usuario", () => {
        buzon.marcarComoFavorito(enviadoId);

        expect(beto.getBuzon().obtenerFavoritos().obtenerCorreos()).toEqual([]);
    });
});

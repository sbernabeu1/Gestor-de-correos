import { describe, test, expect, beforeEach } from "vitest";
import { ServidorCorreo } from "../src/servicios/ServidorCorreo";
import { Usuario } from "../src/servicios/Usuario";
import { Buzon } from "../src/modelo/Buzon";
import { TipoBandeja } from "../src/modelo/Bandeja";

describe("RF-06 Bandejas y movimientos", () => {

    let servidor: ServidorCorreo;
    let ana: Usuario;
    let beto: Usuario;
    let buzon: Buzon;
    let recibidoId: number;
    let enviadoId: number;
    let borradorId: number;

    const todasLasBandejas: TipoBandeja[] = ["entrada", "enviados", "borradores", "eliminados"];

    const cantidadEn = (tipo: TipoBandeja): number => buzon.obtenerCorreos(tipo).length;

    beforeEach(() => {
        servidor = new ServidorCorreo();
        ana = servidor.registrarUsuario("Ana Perez", "ana@gmail.com");
        beto = servidor.registrarUsuario("Beto Gomez", "beto@gmail.com");
        buzon = ana.getBuzon();

        servidor.enviarNuevo("beto@gmail.com", "Recibido", "Cuerpo", [ana.getContacto()]);
        recibidoId = buzon.obtenerCorreos("entrada")[0]!.getId();
        enviadoId = servidor.enviarNuevo("ana@gmail.com", "Enviado", "Cuerpo", [beto.getContacto()]).getId();
        borradorId = servidor.redactar("ana@gmail.com", "Borrador").getId();
    });

    test("se puede consultar cada bandeja", () => {
        expect(buzon.obtenerCorreos("entrada").map(c => c.getAsunto())).toEqual(["Recibido"]);
        expect(buzon.obtenerCorreos("enviados").map(c => c.getAsunto())).toEqual(["Enviado"]);
        expect(buzon.obtenerCorreos("borradores").map(c => c.getAsunto())).toEqual(["Borrador"]);
        expect(buzon.obtenerCorreos("eliminados")).toEqual([]);
    });

    test("cada correo esta en una sola bandeja", () => {
        [recibidoId, enviadoId, borradorId].forEach(id => {
            const bandejasQueLoTienen = todasLasBandejas.filter(tipo =>
                buzon.obtenerCorreos(tipo).some(correo => correo.getId() === id)
            );
            expect(bandejasQueLoTienen).toHaveLength(1);
        });
    });

    test("la lista que devuelve una bandeja es una copia", () => {
        buzon.obtenerCorreos("entrada").pop();

        expect(cantidadEn("entrada")).toBe(1);
    });

    test("eliminar un correo lo pasa a eliminados", () => {
        buzon.eliminar(recibidoId);

        expect(cantidadEn("entrada")).toBe(0);
        expect(cantidadEn("eliminados")).toBe(1);
        expect(buzon.ubicacionDe(recibidoId)).toBe("eliminados");
    });

    test("un correo eliminado vuelve a su bandeja de origen al restaurarlo", () => {
        buzon.eliminar(recibidoId);
        buzon.eliminar(enviadoId);
        buzon.eliminar(borradorId);

        buzon.restaurar(recibidoId);
        buzon.restaurar(enviadoId);
        buzon.restaurar(borradorId);

        expect(buzon.ubicacionDe(recibidoId)).toBe("entrada");
        expect(buzon.ubicacionDe(enviadoId)).toBe("enviados");
        expect(buzon.ubicacionDe(borradorId)).toBe("borradores");
        expect(cantidadEn("eliminados")).toBe(0);
    });

    test("mover y restaurar varias veces no genera duplicados", () => {
        buzon.eliminar(recibidoId);
        buzon.restaurar(recibidoId);
        buzon.mover(recibidoId, "eliminados");
        buzon.mover(recibidoId, "entrada");

        const total = todasLasBandejas.reduce((suma, tipo) => suma + cantidadEn(tipo), 0);
        expect(total).toBe(3);
        expect(cantidadEn("entrada")).toBe(1);
    });

    test("eliminar en un buzon no afecta el buzon de otro usuario", () => {
        buzon.eliminar(enviadoId);

        expect(beto.getBuzon().obtenerCorreos("entrada")).toHaveLength(1);
        expect(beto.getBuzon().obtenerCorreos("eliminados")).toHaveLength(0);
    });

    test("no se puede mover un correo recibido a enviados o borradores", () => {
        expect(() => buzon.mover(recibidoId, "enviados")).toThrow("No se puede mover un correo de entrada a enviados.");
        expect(() => buzon.mover(recibidoId, "borradores")).toThrow("No se puede mover un correo de entrada a borradores.");
        expect(buzon.ubicacionDe(recibidoId)).toBe("entrada");
    });

    test("no se puede mover un correo enviado a entrada o borradores", () => {
        expect(() => buzon.mover(enviadoId, "entrada")).toThrow("No se puede mover un correo de enviados a entrada.");
        expect(() => buzon.mover(enviadoId, "borradores")).toThrow("No se puede mover un correo de enviados a borradores.");
    });

    test("un borrador no puede pasar a enviados moviendolo, solo enviandolo", () => {
        expect(() => buzon.mover(borradorId, "enviados")).toThrow("No se puede mover un correo de borradores a enviados.");
        expect(buzon.ubicacionDe(borradorId)).toBe("borradores");
    });

    test("un correo eliminado solo puede volver a su bandeja de origen", () => {
        buzon.eliminar(recibidoId);

        expect(() => buzon.mover(recibidoId, "enviados")).toThrow("Un correo eliminado solo puede volver a su bandeja de origen.");
        expect(buzon.ubicacionDe(recibidoId)).toBe("eliminados");
    });

    test("no se puede mover un correo a la bandeja donde ya esta", () => {
        expect(() => buzon.mover(recibidoId, "entrada")).toThrow("El correo ya esta en la bandeja entrada.");
    });

    test("no se puede eliminar dos veces ni restaurar algo que no esta eliminado", () => {
        buzon.eliminar(recibidoId);

        expect(() => buzon.eliminar(recibidoId)).toThrow("El correo ya esta eliminado.");
        expect(() => buzon.restaurar(enviadoId)).toThrow("El correo no esta en eliminados.");
    });

    test("no se puede mover un correo que no existe", () => {
        expect(() => buzon.mover(999, "eliminados")).toThrow("El correo no existe.");
    });
});

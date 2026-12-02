import { describe, test, expect, beforeEach } from "vitest";
import { ServidorCorreo } from "../src/servicios/ServidorCorreo";
import { Usuario } from "../src/servicios/Usuario";
import { Contacto } from "../src/modelo/Contacto";

describe("RF-02 Envio de correos", () => {

    let servidor: ServidorCorreo;
    let ana: Usuario;
    let beto: Usuario;
    let carla: Usuario;
    let dario: Usuario;

    beforeEach(() => {
        servidor = new ServidorCorreo();
        ana = servidor.registrarUsuario("Ana Perez", "ana@ucp.edu.ar");
        beto = servidor.registrarUsuario("Beto Gomez", "beto@gmail.com");
        carla = servidor.registrarUsuario("Carla Diaz", "carla@gmail.com");
        dario = servidor.registrarUsuario("Dario Ruiz", "dario@gmail.com");
    });

    test("al enviar, el correo pasa de borradores a enviados del remitente", () => {
        const correo = servidor.redactar("ana@ucp.edu.ar", "Hola", "Cuerpo", [beto.getContacto()]);
        expect(ana.getBuzon().obtenerCorreos("borradores")).toHaveLength(1);

        servidor.enviar("ana@ucp.edu.ar", correo.getId());

        expect(ana.getBuzon().obtenerCorreos("borradores")).toHaveLength(0);
        expect(ana.getBuzon().obtenerCorreos("enviados")).toEqual([correo]);
    });

    test("al enviar, el destinatario lo recibe en su bandeja de entrada", () => {
        servidor.enviarNuevo("ana@ucp.edu.ar", "Hola", "Cuerpo", [beto.getContacto()]);

        const entradaDeBeto = beto.getBuzon().obtenerCorreos("entrada");
        expect(entradaDeBeto).toHaveLength(1);
        expect(entradaDeBeto[0]?.getAsunto()).toBe("Hola");
        expect(entradaDeBeto[0]?.getRemitente()).toBe(ana.getContacto());
    });

    test("un correo enviado a tres destinatarios llega a los tres", () => {
        servidor.enviarNuevo("ana@ucp.edu.ar", "Reunion", "Manana a las 10", [
            beto.getContacto(),
            carla.getContacto(),
            dario.getContacto()
        ]);

        expect(ana.getBuzon().obtenerCorreos("enviados")).toHaveLength(1);
        expect(beto.getBuzon().obtenerCorreos("entrada")).toHaveLength(1);
        expect(carla.getBuzon().obtenerCorreos("entrada")).toHaveLength(1);
        expect(dario.getBuzon().obtenerCorreos("entrada")).toHaveLength(1);
    });

    test("el remitente no recibe su propio correo si no esta entre los destinatarios", () => {
        servidor.enviarNuevo("ana@ucp.edu.ar", "Hola", "Cuerpo", [beto.getContacto()]);

        expect(ana.getBuzon().obtenerCorreos("entrada")).toHaveLength(0);
    });

    test("cada destinatario recibe su propia copia y su estado es independiente", () => {
        const enviado = servidor.enviarNuevo("ana@ucp.edu.ar", "Hola", "Cuerpo", [
            beto.getContacto(),
            carla.getContacto()
        ]);
        const copiaDeBeto = beto.getBuzon().obtenerCorreos("entrada")[0];
        const copiaDeCarla = carla.getBuzon().obtenerCorreos("entrada")[0];

        beto.getBuzon().marcarComoLeido(copiaDeBeto!.getId());

        expect(copiaDeBeto?.getLeido()).toBe(true);
        expect(copiaDeCarla?.getLeido()).toBe(false);
        expect(enviado.getLeido()).toBe(false);
    });

    test("un correo enviado a 100 destinatarios llega a los 100", () => {
        const destinatarios: Contacto[] = [];

        for (let numero = 1; numero <= 100; numero++) {
            const usuario = servidor.registrarUsuario("Alumno " + numero, "alumno" + numero + "@ucp.edu.ar");
            destinatarios.push(usuario.getContacto());
        }

        servidor.enviarNuevo("ana@ucp.edu.ar", "Aviso", "Se suspende la clase", destinatarios);

        const recibieron = destinatarios.filter(contacto =>
            servidor.obtenerUsuario(contacto.getEmail()).getBuzon().obtenerCorreos("entrada").length === 1
        );
        expect(recibieron).toHaveLength(100);
        expect(ana.getBuzon().obtenerCorreos("enviados")).toHaveLength(1);
        expect(ana.getBuzon().obtenerCorreos("enviados")[0]?.getDestinatarios()).toHaveLength(100);
    });

    test("no se puede enviar sin asunto y el correo queda en borradores", () => {
        const correo = servidor.redactar("ana@ucp.edu.ar", "   ", "Cuerpo", [beto.getContacto()]);

        expect(() => servidor.enviar("ana@ucp.edu.ar", correo.getId())).toThrow("El asunto es obligatorio para enviar.");
        expect(ana.getBuzon().obtenerCorreos("borradores")).toEqual([correo]);
        expect(ana.getBuzon().obtenerCorreos("enviados")).toHaveLength(0);
        expect(beto.getBuzon().obtenerCorreos("entrada")).toHaveLength(0);
    });

    test("no se puede enviar sin destinatarios", () => {
        const correo = servidor.redactar("ana@ucp.edu.ar", "Hola", "Cuerpo", []);

        expect(() => servidor.enviar("ana@ucp.edu.ar", correo.getId())).toThrow("Debe haber al menos un destinatario para enviar.");
        expect(ana.getBuzon().obtenerCorreos("enviados")).toHaveLength(0);
    });

    test("no se puede enviar si el remitente no esta registrado", () => {
        expect(() => servidor.enviarNuevo("nadie@gmail.com", "Hola", "Cuerpo", [beto.getContacto()]))
            .toThrow("El usuario nadie@gmail.com no esta registrado.");
        expect(beto.getBuzon().obtenerCorreos("entrada")).toHaveLength(0);
    });

    test("si un destinatario no existe no se entrega a nadie y el correo queda en borradores", () => {
        const externo = new Contacto("Externo", "externo@otro.com");
        const correo = servidor.redactar("ana@ucp.edu.ar", "Hola", "Cuerpo", [beto.getContacto(), externo]);

        expect(() => servidor.enviar("ana@ucp.edu.ar", correo.getId())).toThrow("El usuario externo@otro.com no esta registrado.");
        expect(beto.getBuzon().obtenerCorreos("entrada")).toHaveLength(0);
        expect(ana.getBuzon().obtenerCorreos("borradores")).toEqual([correo]);
        expect(ana.getBuzon().obtenerCorreos("enviados")).toHaveLength(0);
    });

    test("enviar dos veces el mismo correo no genera duplicados", () => {
        const correo = servidor.enviarNuevo("ana@ucp.edu.ar", "Hola", "Cuerpo", [beto.getContacto()]);

        expect(() => servidor.enviar("ana@ucp.edu.ar", correo.getId())).toThrow("El correo ya fue enviado.");
        expect(ana.getBuzon().obtenerCorreos("enviados")).toHaveLength(1);
        expect(beto.getBuzon().obtenerCorreos("entrada")).toHaveLength(1);
    });

    test("un usuario no puede enviar el borrador de otro usuario", () => {
        const correo = servidor.redactar("ana@ucp.edu.ar", "Hola", "Cuerpo", [beto.getContacto()]);

        expect(() => servidor.enviar("carla@gmail.com", correo.getId())).toThrow("El borrador no existe.");
        expect(beto.getBuzon().obtenerCorreos("entrada")).toHaveLength(0);
    });
});

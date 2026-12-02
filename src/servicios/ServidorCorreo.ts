import { Contacto } from "../modelo/Contacto";
import { Correo } from "../modelo/Correo";
import { CambiosBorrador } from "../modelo/Buzon";
import { Usuario } from "./Usuario";

export class ServidorCorreo {

    private usuarios: Usuario[] = [];
    private ultimoId: number = 0;

    public registrarUsuario(nombreCompleto: string, email: string): Usuario {
        const contacto = new Contacto(nombreCompleto, email);

        if (this.buscarUsuario(contacto.getEmail())) {
            throw new Error("Ya existe un usuario con ese email.");
        }

        const usuario = new Usuario(contacto);
        this.usuarios.push(usuario);
        return usuario;
    }

    public buscarUsuario(email: string): Usuario | undefined {
        return this.usuarios.find(usuario => usuario.getContacto().tieneEmail(email));
    }

    public obtenerUsuario(email: string): Usuario {
        const usuario = this.buscarUsuario(email);

        if (!usuario) {
            throw new Error("El usuario " + email + " no esta registrado.");
        }

        return usuario;
    }

    public redactar(
        emailRemitente: string,
        asunto: string = "",
        cuerpo: string = "",
        destinatarios: Contacto[] = []
    ): Correo {
        const remitente = this.obtenerUsuario(emailRemitente);
        const borrador = new Correo(this.nuevoId(), remitente.getContacto(), asunto, cuerpo, destinatarios);

        remitente.getBuzon().guardarBorrador(borrador);
        return borrador;
    }

    public editarBorrador(emailRemitente: string, correoId: number, cambios: CambiosBorrador): Correo {
        return this.obtenerUsuario(emailRemitente).getBuzon().editarBorrador(correoId, cambios);
    }

    public enviar(emailRemitente: string, correoId: number): void {
        const buzonRemitente = this.obtenerUsuario(emailRemitente).getBuzon();

        if (buzonRemitente.ubicacionDe(correoId) === "enviados") {
            throw new Error("El correo ya fue enviado.");
        }

        const correo = buzonRemitente.obtenerBorrador(correoId);
        correo.validarParaEnvio();

        const receptores = correo.getDestinatarios()
            .map(destinatario => this.obtenerUsuario(destinatario.getEmail()));

        buzonRemitente.pasarAEnviados(correoId);

        receptores.forEach(receptor =>
            receptor.getBuzon().recibir(correo.copiarConId(this.nuevoId()))
        );
    }

    public enviarNuevo(
        emailRemitente: string,
        asunto: string,
        cuerpo: string,
        destinatarios: Contacto[]
    ): Correo {
        const correo = this.redactar(emailRemitente, asunto, cuerpo, destinatarios);
        this.enviar(emailRemitente, correo.getId());
        return correo;
    }

    private nuevoId(): number {
        this.ultimoId = this.ultimoId + 1;
        return this.ultimoId;
    }
}

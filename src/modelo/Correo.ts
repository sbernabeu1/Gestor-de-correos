import { Contacto } from "./Contacto";

export class Correo {

    private readonly id: number;
    private readonly remitente: Contacto;
    private asunto: string;
    private cuerpo: string;
    private destinatarios: Contacto[];
    private leido: boolean;
    private favorito: boolean;
    private readonly fechaCreacion: Date;

    constructor(
        id: number,
        remitente: Contacto,
        asunto: string = "",
        cuerpo: string = "",
        destinatarios: Contacto[] = []
    ) {
        if (!Number.isInteger(id) || id <= 0) {
            throw new Error("El id del correo debe ser un numero entero positivo.");
        }

        this.id = id;
        this.remitente = remitente;
        this.asunto = asunto;
        this.cuerpo = cuerpo;
        this.destinatarios = Correo.sinRepetidos(destinatarios);
        this.leido = false;
        this.favorito = false;
        this.fechaCreacion = new Date();
    }

    public getId(): number {
        return this.id;
    }

    public getRemitente(): Contacto {
        return this.remitente;
    }

    public getAsunto(): string {
        return this.asunto;
    }

    public getCuerpo(): string {
        return this.cuerpo;
    }

    public getDestinatarios(): Contacto[] {
        return [...this.destinatarios];
    }

    public getLeido(): boolean {
        return this.leido;
    }

    public getFavorito(): boolean {
        return this.favorito;
    }

    public getFechaCreacion(): Date {
        return new Date(this.fechaCreacion.getTime());
    }

    public setAsunto(asunto: string): void {
        this.asunto = asunto;
    }

    public setCuerpo(cuerpo: string): void {
        this.cuerpo = cuerpo;
    }

    public setDestinatarios(destinatarios: Contacto[]): void {
        this.destinatarios = Correo.sinRepetidos(destinatarios);
    }

    public setLeido(leido: boolean): void {
        this.leido = leido;
    }

    public setFavorito(favorito: boolean): void {
        this.favorito = favorito;
    }

    public validarParaEnvio(): void {
        if (this.asunto.trim().length === 0) {
            throw new Error("El asunto es obligatorio para enviar.");
        }

        if (this.destinatarios.length === 0) {
            throw new Error("Debe haber al menos un destinatario para enviar.");
        }
    }

    public copiarConId(nuevoId: number): Correo {
        return new Correo(
            nuevoId,
            this.remitente,
            this.asunto,
            this.cuerpo,
            this.destinatarios
        );
    }

    private static sinRepetidos(destinatarios: Contacto[]): Contacto[] {
        return destinatarios.filter((contacto, posicion) =>
            destinatarios.findIndex(otro => otro.getEmail() === contacto.getEmail()) === posicion
        );
    }
}

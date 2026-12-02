import { Contacto } from "../modelo/Contacto";

export class Agenda {

    private contactos: Contacto[] = [];

    public agregarContacto(contacto: Contacto): void {
        if (this.existe(contacto.getEmail())) {
            throw new Error("Ya existe un contacto con ese email.");
        }

        this.contactos.push(contacto);
    }

    public buscarContacto(email: string): Contacto | undefined {
        return this.contactos.find(contacto => contacto.tieneEmail(email));
    }

    public obtenerContactos(): Contacto[] {
        return [...this.contactos];
    }

    public modificarContacto(emailActual: string, nuevoNombre: string, nuevoEmail: string): Contacto {
        const actual = this.contactoExistente(emailActual);
        const modificado = new Contacto(nuevoNombre, nuevoEmail);

        if (!actual.tieneEmail(modificado.getEmail()) && this.existe(modificado.getEmail())) {
            throw new Error("Ya existe un contacto con ese email.");
        }

        this.contactos = this.contactos.map(contacto => contacto === actual ? modificado : contacto);
        return modificado;
    }

    public eliminarContacto(email: string): void {
        const contacto = this.contactoExistente(email);
        this.contactos = this.contactos.filter(c => c !== contacto);
    }

    private contactoExistente(email: string): Contacto {
        const contacto = this.buscarContacto(email);

        if (!contacto) {
            throw new Error("El contacto no existe.");
        }

        return contacto;
    }

    private existe(email: string): boolean {
        return this.contactos.some(contacto => contacto.tieneEmail(email));
    }
}

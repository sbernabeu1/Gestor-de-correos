import { Contacto } from "../modelo/Contacto";
import { Buzon } from "../modelo/Buzon";
import { Agenda } from "./Agenda";
import { GestorFiltros } from "./GestorFiltros";

export class Usuario {

    private readonly contacto: Contacto;
    private readonly buzon: Buzon;
    private readonly agenda: Agenda;
    private readonly filtros: GestorFiltros;

    constructor(contacto: Contacto) {
        this.contacto = contacto;
        this.buzon = new Buzon();
        this.agenda = new Agenda();
        this.filtros = new GestorFiltros();
    }

    public getContacto(): Contacto {
        return this.contacto;
    }

    public getEmail(): string {
        return this.contacto.getEmail();
    }

    public getBuzon(): Buzon {
        return this.buzon;
    }

    public getAgenda(): Agenda {
        return this.agenda;
    }

    public getFiltros(): GestorFiltros {
        return this.filtros;
    }
}

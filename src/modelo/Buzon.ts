import { Contacto } from "./Contacto";
import { Correo } from "./Correo";
import { Bandeja, TipoBandeja } from "./Bandeja";
import { VistaFavoritos } from "./VistaFavoritos";
import { ColeccionDeCorreos } from "./ColeccionDeCorreos";
import { contieneTexto } from "../filtros/Predicados";

export type CambiosBorrador = {
    asunto?: string;
    cuerpo?: string;
    destinatarios?: Contacto[];
};

export class Buzon {

    private readonly bandejas: Map<TipoBandeja, Bandeja>;
    private readonly origenes: Map<number, TipoBandeja>;
    private readonly favoritos: VistaFavoritos;

    constructor() {
        this.bandejas = new Map<TipoBandeja, Bandeja>([
            ["entrada", new Bandeja("entrada")],
            ["enviados", new Bandeja("enviados")],
            ["borradores", new Bandeja("borradores")],
            ["eliminados", new Bandeja("eliminados")]
        ]);
        this.origenes = new Map<number, TipoBandeja>();
        this.favoritos = new VistaFavoritos([
            this.bandeja("entrada"),
            this.bandeja("enviados"),
            this.bandeja("borradores")
        ]);
    }

    public obtenerBandeja(tipo: TipoBandeja): ColeccionDeCorreos {
        return this.bandeja(tipo);
    }

    public obtenerCorreos(tipo: TipoBandeja): Correo[] {
        return this.bandeja(tipo).obtenerCorreos();
    }

    public obtenerFavoritos(): VistaFavoritos {
        return this.favoritos;
    }

    public obtenerNoLeidos(tipo: TipoBandeja): Correo[] {
        return this.obtenerCorreos(tipo).filter(correo => !correo.getLeido());
    }

    public buscarEnEntrada(texto: string): Correo[] {
        return this.obtenerCorreos("entrada").filter(contieneTexto(texto));
    }

    public buscarCorreo(correoId: number): Correo | undefined {
        const tipo = this.ubicacionDe(correoId);
        return tipo ? this.bandeja(tipo).buscarPorId(correoId) : undefined;
    }

    public ubicacionDe(correoId: number): TipoBandeja | undefined {
        return [...this.bandejas.values()]
            .find(bandeja => bandeja.contiene(correoId))
            ?.getTipo();
    }

    public guardarBorrador(correo: Correo): void {
        this.verificarQueNoExiste(correo.getId());
        this.bandeja("borradores").agregar(correo);
    }

    public obtenerBorrador(correoId: number): Correo {
        const borrador = this.bandeja("borradores").buscarPorId(correoId);

        if (!borrador) {
            throw new Error("El borrador no existe.");
        }

        return borrador;
    }

    public editarBorrador(correoId: number, cambios: CambiosBorrador): Correo {
        const borrador = this.obtenerBorrador(correoId);

        if (cambios.asunto !== undefined) {
            borrador.setAsunto(cambios.asunto);
        }

        if (cambios.cuerpo !== undefined) {
            borrador.setCuerpo(cambios.cuerpo);
        }

        if (cambios.destinatarios !== undefined) {
            borrador.setDestinatarios(cambios.destinatarios);
        }

        return borrador;
    }

    public pasarAEnviados(correoId: number): void {
        const borrador = this.bandeja("borradores").quitar(correoId);
        this.bandeja("enviados").agregar(borrador);
    }

    public recibir(correo: Correo): void {
        this.verificarQueNoExiste(correo.getId());
        this.bandeja("entrada").agregar(correo);
    }

    public mover(correoId: number, destino: TipoBandeja): void {
        const origen = this.ubicacionDe(correoId);

        if (!origen) {
            throw new Error("El correo no existe.");
        }

        if (origen === destino) {
            throw new Error("El correo ya esta en la bandeja " + destino + ".");
        }

        if (origen === "eliminados") {
            this.validarRestauracion(correoId, destino);
        } else if (destino !== "eliminados") {
            throw new Error("No se puede mover un correo de " + origen + " a " + destino + ".");
        }

        const correo = this.bandeja(origen).quitar(correoId);
        this.bandeja(destino).agregar(correo);

        if (destino === "eliminados") {
            this.origenes.set(correoId, origen);
        } else {
            this.origenes.delete(correoId);
        }
    }

    public eliminar(correoId: number): void {
        if (this.ubicacionDe(correoId) === "eliminados") {
            throw new Error("El correo ya esta eliminado.");
        }

        this.mover(correoId, "eliminados");
    }

    public restaurar(correoId: number): void {
        const origen = this.origenes.get(correoId);

        if (this.ubicacionDe(correoId) !== "eliminados" || !origen) {
            throw new Error("El correo no esta en eliminados.");
        }

        this.mover(correoId, origen);
    }

    public marcarComoLeido(correoId: number): void {
        this.correoExistente(correoId).setLeido(true);
    }

    public marcarComoNoLeido(correoId: number): void {
        this.correoExistente(correoId).setLeido(false);
    }

    public marcarComoFavorito(correoId: number): void {
        this.correoExistente(correoId).setFavorito(true);
    }

    public desmarcarFavorito(correoId: number): void {
        this.correoExistente(correoId).setFavorito(false);
    }

    private validarRestauracion(correoId: number, destino: TipoBandeja): void {
        const origen = this.origenes.get(correoId);

        if (destino !== origen) {
            throw new Error("Un correo eliminado solo puede volver a su bandeja de origen.");
        }
    }

    private correoExistente(correoId: number): Correo {
        const correo = this.buscarCorreo(correoId);

        if (!correo) {
            throw new Error("El correo no existe.");
        }

        return correo;
    }

    private verificarQueNoExiste(correoId: number): void {
        if (this.ubicacionDe(correoId)) {
            throw new Error("Ya existe un correo con ese id en el buzon.");
        }
    }

    private bandeja(tipo: TipoBandeja): Bandeja {
        const bandeja = this.bandejas.get(tipo);

        if (!bandeja) {
            throw new Error("La bandeja no existe.");
        }

        return bandeja;
    }
}

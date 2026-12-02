import { Correo } from "./Correo";
import { ColeccionDeCorreos } from "./ColeccionDeCorreos";

export type TipoBandeja = "entrada" | "enviados" | "borradores" | "eliminados";

export class Bandeja implements ColeccionDeCorreos {

    private readonly tipo: TipoBandeja;
    private correos: Correo[] = [];

    constructor(tipo: TipoBandeja) {
        this.tipo = tipo;
    }

    public getTipo(): TipoBandeja {
        return this.tipo;
    }

    public agregar(correo: Correo): void {
        if (this.contiene(correo.getId())) {
            throw new Error("El correo ya esta en la bandeja " + this.tipo + ".");
        }

        this.correos.push(correo);
    }

    public quitar(correoId: number): Correo {
        const correo = this.buscarPorId(correoId);

        if (!correo) {
            throw new Error("El correo no esta en la bandeja " + this.tipo + ".");
        }

        this.correos = this.correos.filter(c => c.getId() !== correoId);
        return correo;
    }

    public buscarPorId(correoId: number): Correo | undefined {
        return this.correos.find(correo => correo.getId() === correoId);
    }

    public contiene(correoId: number): boolean {
        return this.correos.some(correo => correo.getId() === correoId);
    }

    public obtenerCorreos(): Correo[] {
        return [...this.correos];
    }

    public cantidad(): number {
        return this.correos.length;
    }
}

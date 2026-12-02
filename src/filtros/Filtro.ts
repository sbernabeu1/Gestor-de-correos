import { Correo } from "../modelo/Correo";
import { ColeccionDeCorreos } from "../modelo/ColeccionDeCorreos";
import { Predicado } from "./Predicados";

export class Filtro {

    private readonly nombre: string;
    private readonly condicion: Predicado;

    constructor(nombre: string, condicion: Predicado) {
        if (nombre.trim().length === 0) {
            throw new Error("El nombre del filtro es obligatorio.");
        }

        this.nombre = nombre.trim();
        this.condicion = condicion;
    }

    public getNombre(): string {
        return this.nombre;
    }

    public cumple(correo: Correo): boolean {
        return this.condicion(correo);
    }

    public aplicar(coleccion: ColeccionDeCorreos): Correo[] {
        return coleccion.obtenerCorreos().filter(correo => this.cumple(correo));
    }
}

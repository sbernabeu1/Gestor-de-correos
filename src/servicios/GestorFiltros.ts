import { Correo } from "../modelo/Correo";
import { ColeccionDeCorreos } from "../modelo/ColeccionDeCorreos";
import { Filtro } from "../filtros/Filtro";

export class GestorFiltros {

    private static readonly MAXIMO_FILTROS = 5;
    private filtros: Filtro[] = [];

    public agregarFiltro(filtro: Filtro): void {
        if (this.existe(filtro.getNombre())) {
            throw new Error("Ya existe un filtro con ese nombre.");
        }

        if (this.filtros.length >= GestorFiltros.MAXIMO_FILTROS) {
            throw new Error("No se pueden registrar mas de cinco filtros.");
        }

        this.filtros.push(filtro);
    }

    public eliminarFiltro(nombre: string): void {
        this.obtenerFiltro(nombre);
        this.filtros = this.filtros.filter(filtro => filtro.getNombre() !== nombre.trim());
    }

    public obtenerFiltro(nombre: string): Filtro {
        const filtro = this.filtros.find(f => f.getNombre() === nombre.trim());

        if (!filtro) {
            throw new Error("El filtro no existe.");
        }

        return filtro;
    }

    public obtenerFiltros(): Filtro[] {
        return [...this.filtros];
    }

    public aplicarFiltro(nombre: string, coleccion: ColeccionDeCorreos): Correo[] {
        return this.obtenerFiltro(nombre).aplicar(coleccion);
    }

    private existe(nombre: string): boolean {
        return this.filtros.some(filtro => filtro.getNombre() === nombre.trim());
    }
}

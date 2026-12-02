import { Correo } from "./Correo";
import { ColeccionDeCorreos } from "./ColeccionDeCorreos";

export class VistaFavoritos implements ColeccionDeCorreos {

    private readonly origenes: ColeccionDeCorreos[];

    constructor(origenes: ColeccionDeCorreos[]) {
        this.origenes = [...origenes];
    }

    public obtenerCorreos(): Correo[] {
        const todos = this.origenes.flatMap(origen => origen.obtenerCorreos());
        const favoritos = todos.filter(correo => correo.getFavorito());

        return favoritos.filter((correo, posicion) =>
            favoritos.findIndex(otro => otro.getId() === correo.getId()) === posicion
        );
    }
}

import { Correo } from "../modelo/Correo";
import { ColeccionDeCorreos } from "../modelo/ColeccionDeCorreos";
import { Predicado } from "../filtros/Predicados";

export const obtenerAsuntos = (coleccion: ColeccionDeCorreos): string[] =>
    coleccion.obtenerCorreos().map(correo => correo.getAsunto());

export const filtrarCorreos = (coleccion: ColeccionDeCorreos, condicion: Predicado): Correo[] =>
    coleccion.obtenerCorreos().filter(condicion);

export const contarNoLeidos = (coleccion: ColeccionDeCorreos): number =>
    coleccion.obtenerCorreos().reduce((total, correo) => correo.getLeido() ? total : total + 1, 0);

export const contarPorRemitente = (coleccion: ColeccionDeCorreos): Record<string, number> =>
    coleccion.obtenerCorreos().reduce((conteo, correo) => {
        const email = correo.getRemitente().getEmail();
        conteo[email] = (conteo[email] ?? 0) + 1;
        return conteo;
    }, {} as Record<string, number>);

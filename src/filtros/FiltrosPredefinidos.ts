import {
    Predicado,
    combinarAND,
    combinarOR,
    combinarNOT,
    esLeido,
    esNoLeido,
    esFavorito,
    asuntoContiene,
    cuerpoContiene,
    remitenteDelDominio,
    enviadoPor
} from "./Predicados";

export const correosUcp: Predicado = remitenteDelDominio("ucp.edu.ar");

export const academicosImportantes: Predicado = combinarAND(
    correosUcp,
    asuntoContiene("Examen")
);

export const pendientesDeRevision: Predicado = combinarAND(
    esNoLeido,
    cuerpoContiene("Entrega")
);

export const personalesPrioritarios = (email: string): Predicado =>
    combinarAND(esFavorito, enviadoPor(email));

export const paraSeguimiento: Predicado = combinarAND(
    combinarOR(asuntoContiene("Proyecto"), asuntoContiene("Reunion")),
    combinarNOT(esLeido)
);

import { Correo } from "../modelo/Correo";
import { Contacto } from "../modelo/Contacto";

export type Predicado = (correo: Correo) => boolean;

export const combinarAND = (...predicados: Predicado[]): Predicado =>
    (correo) => predicados.every(predicado => predicado(correo));

export const combinarOR = (...predicados: Predicado[]): Predicado =>
    (correo) => predicados.some(predicado => predicado(correo));

export const combinarNOT = (predicado: Predicado): Predicado =>
    (correo) => !predicado(correo);

const incluye = (texto: string, buscado: string): boolean =>
    texto.toLowerCase().includes(buscado.trim().toLowerCase());

const contactoContiene = (contacto: Contacto, texto: string): boolean =>
    incluye(contacto.getNombreCompleto(), texto) || incluye(contacto.getEmail(), texto);

export const esLeido: Predicado = (correo) => correo.getLeido();

export const esNoLeido: Predicado = combinarNOT(esLeido);

export const esFavorito: Predicado = (correo) => correo.getFavorito();

export const asuntoContiene = (texto: string): Predicado =>
    (correo) => incluye(correo.getAsunto(), texto);

export const cuerpoContiene = (texto: string): Predicado =>
    (correo) => incluye(correo.getCuerpo(), texto);

export const remitenteContiene = (texto: string): Predicado =>
    (correo) => contactoContiene(correo.getRemitente(), texto);

export const destinatarioContiene = (texto: string): Predicado =>
    (correo) => correo.getDestinatarios().some(contacto => contactoContiene(contacto, texto));

export const contieneTexto = (texto: string): Predicado =>
    combinarOR(
        asuntoContiene(texto),
        cuerpoContiene(texto),
        remitenteContiene(texto),
        destinatarioContiene(texto)
    );

export const remitenteDelDominio = (dominio: string): Predicado =>
    (correo) => correo.getRemitente().getEmail().endsWith("@" + dominio.trim().toLowerCase());

export const enviadoPor = (email: string): Predicado =>
    (correo) => correo.getRemitente().tieneEmail(email);

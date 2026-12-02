export class Contacto {

    private readonly nombreCompleto: string;
    private readonly email: string;

    constructor(nombreCompleto: string, email: string) {
        this.nombreCompleto = Contacto.validarNombre(nombreCompleto);
        this.email = Contacto.validarEmail(email);
    }

    public getNombreCompleto(): string {
        return this.nombreCompleto;
    }

    public getEmail(): string {
        return this.email;
    }

    public tieneEmail(email: string): boolean {
        return this.email === email.trim().toLowerCase();
    }

    private static validarNombre(nombreCompleto: string): string {
        const nombre = nombreCompleto.trim();

        if (nombre.length === 0) {
            throw new Error("El nombre completo es obligatorio.");
        }

        return nombre;
    }

    private static validarEmail(email: string): string {
        const emailNormalizado = email.trim().toLowerCase();
        const formatoValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!formatoValido.test(emailNormalizado)) {
            throw new Error("El email no es valido.");
        }

        return emailNormalizado;
    }
}


// Generar un email aleatorio recibiendo un mail valido por parametro
export function generarEmailAleatorio(emailValido: string): string {
    const nombre = emailValido.split('@')[0];
    const dominio = emailValido.split('@')[1];
    const numeroAleatorio = Math.floor(Math.random() * 10000);
    return `${nombre}${numeroAleatorio}@${dominio}`;
}
    
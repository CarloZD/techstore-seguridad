export const validarPassword = (password) => {
  const tieneMayuscula = /[A-Z]/.test(password);
  const tieneNumero = /[0-9]/.test(password);
  const tieneEspecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);

  return password.length >= 8 &&
    tieneMayuscula &&
    tieneNumero &&
    tieneEspecial;
};
const eur = new Intl.NumberFormat("pt-PT", { style: "currency", currency: "EUR" });

export const formatPrice = (cents: number) => eur.format(cents / 100);

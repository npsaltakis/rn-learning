let cart = [
    {
        name: "Apple",
        price: 1.5,
        qty: 1
    },
    {
        name: "Banana",
        price: 0.5,
        qty: 5
    },
    {
        name: "Orange",
        price: 0.8,
        qty: 2
    },
    {
        name: "Grape",
        price: 2.0,
        qty: 4
    }
];

const erotima1 = cart.reduce((total, item) => {
    return total + item.qty;
}, 0);
console.log(erotima1);

const erotima2 = cart.reduce((total, item) => {
    return total + (item.price * item.qty);
}, 0);
console.log(`Σύνολο: ${erotima2.toFixed(2)} Ευρώ`);

const erotima3 = cart.reduce((total, item) => {
    return total.price > item.price ? total : item;
}, { name: "", price: 0 });
console.log(erotima3.name);

const erotima4 = [... cart]
    .sort((a, b) => {
        return a.price - b.price;
    })
    .map((item) => {
        return item.name;
    });
console.log(erotima4);

const erotima5 = cart.map((item) => {
    return `${item.name} - ${item.price > 20 ? "Ακριβό" : "Φτηνό"}`;
});
console.log(erotima5);

const erotima6 = cart
    .filter((item) => {
        return item.qty > 1;
    })
    .reduce((total, item) => {
        return total + (item.price * item.qty);
    }, 0);
console.log(erotima6.toFixed(2));
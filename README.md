# 🐼 Shopping with Bubu

A simple, mobile-friendly shopping list app with a panda mascot. Add what you need, then tick it off when it's in the cart.

**🔗 Live demo:** [shop14.netlify.app](https://shop14.netlify.app/)

## ✨ Features

- **Add items** by typing a name (up to 40 characters) and pressing Enter or **Add to Cart**
- **Quick add** common items with one tap: Milk, Eggs, Bread, Fruits, Rice, Wheat, Sugar and Coke
- **Tick off items** to strike them through
- **Remove items** one at a time with ✕, or empty the list with **Clear cart**
- **Items-left counter** that updates as you shop
- **Saved in your browser:** the list is kept in `localStorage`, so it survives a page refresh
- **Home screen icons** and a web app manifest, for adding the app to your phone

## 🛠️ Built with

- HTML5
- CSS3
- Vanilla JavaScript (no frameworks, no build step)
- Hosted on [Netlify](https://www.netlify.com/)

## 🚀 Run it locally

1. Clone the repository:

   ```bash
   git clone https://github.com/Indraneel014/Shopping-with-bubu.git
   cd Shopping-with-bubu
   ```

2. Start a local server (this needs Python 3):

   ```bash
   python -m http.server 8000
   ```

3. Open [http://localhost:8000](http://localhost:8000) in your browser.

## 📖 How to use

1. Type an item or tap one of the quick-add buttons.
2. Tick the circle next to an item once it's in your cart.
3. Tap ✕ to remove an item, or **Clear cart** to start over.

Your list is stored only in the browser you're using. It doesn't sync between devices.

## 📁 Project structure

```
Shopping-with-bubu/
├── images/            # Mascot image, favicons and app icons
├── index.html         # Page structure
├── script.js          # Cart logic and local storage
├── style.css          # Styling
└── site.webmanifest   # App name, icons and theme colors
```

## 🤝 Contributing

Suggestions and improvements are welcome. Fork the repository, create a branch and open a pull request.

## 👤 Author

[Indraneel014](https://github.com/Indraneel014)

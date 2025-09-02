// Carousel data
const featuredBooks = [
  {
    title: "Love You to the Moon",
    img: "https://images-na.ssl-images-amazon.com/images/I/81eB+7+CkUL.jpg",
    price: "$15.99",
    oldPrice: "$20.99",
  },
  {
    title: "The Great GatsBy",
    img: "https://images-na.ssl-images-amazon.com/images/I/81af+MCATTL.jpg",
    price: "$12.99",
    oldPrice: "$18.99",
  },
  {
    title: "Think and Grow Rich",
    img: "https://images-na.ssl-images-amazon.com/images/I/71UypkUjStL.jpg",  // corrected here
    price: "$14.99",
    oldPrice: "$19.99",
  },
  {
    title: "1984",
    img: "https://images-na.ssl-images-amazon.com/images/I/71kxa1-0mfL.jpg",
    price: "$11.99",
    oldPrice: "$15.99",
  },
  
  
];
const allBooks = [...featuredBooks /* add other arrays here */];

const cart = [];
const wishlist = [];

const searchInput = document.getElementById('searchInput');
const searchResults = document.getElementById('searchResults');

// Search feature
function clearSearchResults() {
  searchResults.innerHTML = '';
  searchResults.style.display = 'none';
}
function renderSearchResults(list) {
  searchResults.innerHTML = '';
  if (list.length === 0) {
    searchResults.innerHTML = '<div style="padding:12px;color:#555;">No books found.</div>';
  } else {
    list.forEach(book => {
      const div = document.createElement('div');
      div.className = 'search-result-item';
      div.textContent = book.title;
      div.style.cssText = 'padding:12px; cursor:pointer; font-weight:600; border-bottom:1px solid #eee; transition:transform 0.1s ease;';
      div.onmouseenter = () => (div.style.transform = 'scale(1.04)');
      div.onmouseleave = () => (div.style.transform = 'scale(1)');
      div.onclick = () => {
        openBookDetailModal(book);
        clearSearchResults();
        searchInput.value = '';
      };
      searchResults.appendChild(div);
    });
  }
  searchResults.style.display = 'block';
}
searchInput.addEventListener('input', () => {
  const query = searchInput.value.trim().toLowerCase();
  if (!query) {
    clearSearchResults();
    return;
  }
  const filtered = allBooks.filter(book => book.title.toLowerCase().includes(query));
  renderSearchResults(filtered);
});
document.addEventListener('click', e => {
  if (!searchResults.contains(e.target) && e.target !== searchInput) clearSearchResults();
});

// Render carousel
function renderFeaturedBooks() {
  const container = document.getElementById('featuredCarousel');
  container.innerHTML = '';
  featuredBooks.forEach(book => {
    const card = document.createElement('div');
    card.className = "book-card";
    card.innerHTML = `
      <img src="${book.img}" alt="${book.title}">
      <h3>${book.title}</h3>
      <p>${book.price} <span class="old-price">${book.oldPrice}</span></p>
      <div class="stars">★★★★☆</div>
      <button class="btn">Add To Cart</button>
      <button class="heart-toggle" aria-label="Wishlist">${wishlist.some(b => b.title === book.title) ? '❤️' : '♡'}</button>
    `;
    container.appendChild(card);
  });
}
document.getElementById('featuredPrev').onclick = () => {
  document.getElementById('featuredCarousel').scrollBy({ left: -320, behavior: 'smooth' });
};
document.getElementById('featuredNext').onclick = () => {
  document.getElementById('featuredCarousel').scrollBy({ left: 320, behavior: 'smooth' });
};

// Update cart/wishlist badges
function updateBadges() {
  [['cart', cart.length], ['wishlist', wishlist.length]].forEach(([id, count]) => {
    const icon = document.getElementById(id + 'Icon') || document.getElementById(id);
    let badge = document.getElementById(id + 'Count');
    if (!badge && icon) {
      badge = document.createElement('span');
      badge.id = id + 'Count';
      badge.style.cssText = 'background:red;color:#fff;font-size:12px;padding:2px 6px;border-radius:50%;position:absolute;top:-6px;right:-6px;';
      icon.style.position = 'relative';
      icon.appendChild(badge);
    }
    if (badge) badge.textContent = count;
  });
}

// Extract book details helper
function extractBookDetails(card) {
  return {
    title: card.querySelector('h3').textContent,
    img: card.querySelector('img').src,
    price: card.querySelector('p').childNodes[0].textContent.trim(),
    oldPrice: card.querySelector('.old-price') ? card.querySelector('.old-price').textContent.trim() : ''
  };
}

// Event delegation for buttons & clicks
document.addEventListener('click', e => {
  if (e.target.classList.contains('btn') && e.target.textContent.trim() === 'Add To Cart') {
    const card = e.target.closest('.book-card, #featuredCarousel');
    if (!card) return;
    const book = extractBookDetails(card);
    if (!cart.some(b => b.title === book.title)) {
      cart.push(book);
      updateBadges();
      alert(`Added "${book.title}" to cart`);
    }
  } else if (e.target.classList.contains('heart-toggle')) {
    const card = e.target.closest('.book-card, #featuredCarousel');
    if (!card) return;
    const book = extractBookDetails(card);
    const idx = wishlist.findIndex(b => b.title === book.title);
    if (idx === -1) {
      wishlist.push(book);
      e.target.textContent = '❤️';
    } else {
      wishlist.splice(idx, 1);
      e.target.textContent = '♡';
    }
    updateBadges();
  } else if ((e.target.tagName === 'IMG' || e.target.tagName === 'H3') && e.target.closest('.book-card, #featuredCarousel')) {
    e.preventDefault();
    const card = e.target.closest('.book-card, #featuredCarousel');
    const book = extractBookDetails(card);
    openBookDetailModal(book);
  } else if (e.target.classList.contains('remove-cart')) {
    const idx = +e.target.dataset.idx;
    if (!isNaN(idx)) {
      cart.splice(idx, 1);
      updateBadges();
      showCartModal();
    }
  } else if (e.target.classList.contains('remove-wishlist')) {
    const idx = +e.target.dataset.idx;
    if (!isNaN(idx)) {
      wishlist.splice(idx, 1);
      updateBadges();
      showWishlistModal();
    }
  }
});

// Cart modal and checkout button
function createModal(id, title) {
  if(document.getElementById(id)) return;
  const modal = document.createElement('div');
  modal.id = id;
  modal.className = 'modal';
  modal.innerHTML = `
    <div class="modal-content cart-modal-content">
      <span class="close-btn" id="close-${id}">&times;</span>
      <h2>${title}</h2>
      <ul id="${id}List" style="list-style:none; padding:0; max-height:300px; overflow-y:auto; margin-top:1rem;"></ul>
    </div>
  `;
  document.body.appendChild(modal);
  document.getElementById('close-' + id).onclick = () => modal.style.display = 'none';
  modal.onclick  = e => { if(e.target === modal) modal.style.display = 'none'; }
}

function showCartModal(){
  createModal('cartModal', 'Your Cart');
  const container = document.getElementById('cartModalList');
  container.innerHTML = '';
  if(cart.length === 0){
    container.innerHTML = '<li>Your cart is empty</li>';
  } else {
    cart.forEach((book, idx) => {
      const li = document.createElement('li');
      li.style = 'display:flex; justify-content:space-between; gap:12px; margin-bottom:12px;';
      li.innerHTML = `
        <div style="display:flex; align-items:center; gap:12px;">
          <img src="${book.img}" alt="${book.title}" style="width:50px; height:70px; object-fit:cover; border-radius:4px;" />
          <div><strong>${idx+1}. ${book.title}</strong><br/>${book.price} <span class="old-price">${book.oldPrice}</span></div>
        </div>
        <span class="remove-cart" data-idx="${idx}" style="color:#dc3545; cursor:pointer; text-decoration:underline; font-size:0.85rem;">Remove</span>
      `;
      container.appendChild(li);
    });
    // Add Checkout button
    const checkoutBtn = document.createElement('button');
    checkoutBtn.textContent = 'Checkout';
    checkoutBtn.style.cssText = 'width:100%; padding: 10px; background:#22a86e; color:#fff; border:none; border-radius:6px; font-size:1.1rem; cursor:pointer; margin-top:10px;';
    checkoutBtn.onclick = () => {
      alert('Proceeding to checkout');
      document.getElementById('cartModal').style.display = 'none';
    };
    container.appendChild(checkoutBtn);
  }
  document.getElementById('cartModal').style.display = 'flex';
}
document.getElementById('cartIcon').onclick = showCartModal;

// Wishlist modal
function showWishlistModal(){
  createModal('wishlistModal', 'Your Wishlist');
  const container = document.getElementById('wishlistModalList');
  container.innerHTML = '';
  if(wishlist.length === 0){
    container.innerHTML = '<li>Your wishlist is empty</li>';
  } else {
    wishlist.forEach((book, idx) => {
      const li = document.createElement('li');
      li.style = 'display:flex; justify-content:space-between; gap:12px; margin-bottom:12px;';
      li.innerHTML = `
        <div style="display:flex; align-items:center; gap:12px;">
          <img src="${book.img}" alt="${book.title}" style="width:50px; height:70px; object-fit:cover; border-radius:4px;" />
          <div><strong>${idx+1}. ${book.title}</strong><br/>${book.price} <span class="old-price">${book.oldPrice}</span></div>
        </div>
        <span class="remove-wishlist" data-idx="${idx}" style="color:#dc3545; cursor:pointer; text-decoration:underline; font-size:0.85rem;">Remove</span>
      `;
      container.appendChild(li);
    });
  }
  document.getElementById('wishlistModal').style.display = 'flex';
}
document.getElementById('heartIcon').onclick = showWishlistModal;

// Book detail modal
const bookModalHTML = `
  <div class="modal-content book-modal-content">
    <span id="bookModalClose" class="close-btn">&times;</span>
    <img id="bookModalImg" src="" alt="" style="width:150px; height:220px; border-radius:10px; display:block; margin: 0 auto 15px auto; object-fit:cover;">
    <h2 id="bookModalTitle"></h2>
    <p id="bookModalPrice"></p>
    <p id="bookModalOldPrice" class="old-price"></p>
    <button id="bookModalAddCartBtn" class="btn">Add To Cart</button>
    <button id="bookModalHeartToggle" class="heart-toggle" style="font-size:24px; background:none; border:none; cursor:pointer; margin-left:10px;">♡</button>
  </div>
`;
const bookModal = document.createElement('div');
bookModal.id = 'bookModal';
bookModal.className = 'modal';
bookModal.innerHTML = bookModalHTML;
document.body.appendChild(bookModal);

const bookModalImg = document.getElementById('bookModalImg');
const bookModalTitle = document.getElementById('bookModalTitle');
const bookModalPrice = document.getElementById('bookModalPrice');
const bookModalOldPrice = document.getElementById('bookModalOldPrice');
const bookModalAddCartBtn = document.getElementById('bookModalAddCartBtn');
const bookModalHeartToggle = document.getElementById('bookModalHeartToggle');
const bookModalClose = document.getElementById('bookModalClose');

function openBookDetailModal(book) {
  bookModalImg.src = book.img;
  bookModalImg.alt = book.title;
  bookModalTitle.textContent = book.title;
  bookModalPrice.textContent = book.price;
  bookModalOldPrice.textContent = book.oldPrice || '';
  bookModalAddCartBtn.disabled = cart.some(item => item.title === book.title);
  bookModalAddCartBtn.onclick = () => {
    if(!cart.some(item => item.title === book.title)){
      cart.push(book);
      updateBadges();
      bookModalAddCartBtn.disabled = true;
    }
  };
  bookModalHeartToggle.textContent = wishlist.some(item => item.title === book.title) ? '❤️' : '♡';
  bookModalHeartToggle.onclick = () => {
    const idx = wishlist.findIndex(item => item.title === book.title);
    if(idx === -1){
      wishlist.push(book);
      bookModalHeartToggle.textContent = '❤️';
    } else {
      wishlist.splice(idx, 1);
      bookModalHeartToggle.textContent = '♡';
    }
    updateBadges();
  };
  bookModal.style.display = 'flex';
}
bookModalClose.onclick = () => bookModal.style.display = 'none';
bookModal.onclick = e => { if(e.target === bookModal) bookModal.style.display = 'none'; };

// Open modal on book image or title click
document.addEventListener('click', e => {
  if((e.target.tagName === 'IMG' || e.target.tagName === 'H3') && e.target.closest('.book-card, #featuredCarousel')){
    e.preventDefault();
    const card = e.target.closest('.book-card, #featuredCarousel');
    const book = extractBookDetails(card);
    openBookDetailModal(book);
  }
});

// Initial setup on page load
window.onload = () => {
  renderFeaturedBooks();
  updateBadges();
};

// Show sign in modal on profile icon click
document.getElementById('profileIcon').onclick = function() {
  document.getElementById('signinModal').style.display = "flex";
};

// Close buttons
document.getElementById('closeSignInModal').onclick = function() {
  document.getElementById('signinModal').style.display = "none";
};
document.getElementById('closeCreateModal').onclick = function() {
  document.getElementById('createAccountModal').style.display = "none";
};

// Switch to Create Account
document.getElementById('openCreateAccount').onclick = function(e) {
  e.preventDefault();
  document.getElementById('signinModal').style.display = "none";
  document.getElementById('createAccountModal').style.display = "flex";
};

// Close modal if clicking outside box
window.onclick = function(event) {
  if(event.target === document.getElementById('signinModal'))
    document.getElementById('signinModal').style.display = "none";
  if(event.target === document.getElementById('createAccountModal'))
    document.getElementById('createAccountModal').style.display = "none";
};

// Demo in-memory user account
let currentUser = '';

// Create Account: stores username
let registeredUser = null;   // To store created account info (username & password)

document.getElementById('createAccountForm').onsubmit = function(e) {
  e.preventDefault();
  const uname = document.getElementById('newUsername').value.trim();
  const email = document.getElementById('newEmail').value.trim();
  const pwd = document.getElementById('newPassword').value.trim();
  const msg = document.getElementById('createAccountMsg');

  if (!uname || !email || !pwd) {
    msg.style.color = "red";
    msg.textContent = "Please fill all fields.";
    return;
  }

  // Store user details without logging in
  registeredUser = { username: uname, password: pwd };

  msg.style.color = "green";
  msg.textContent = "Account created successfully! Please log in.";

  setTimeout(() => {
    document.getElementById('createAccountModal').style.display = "none";
    msg.textContent = "";
  }, 1500);
};

document.getElementById('loginForm').onsubmit = function(e) {
  e.preventDefault();
  const uname = document.getElementById('loginUsername').value.trim();
  const pwd = document.getElementById('loginPassword').value.trim();
  const msg = document.getElementById('loginMsg');

  if (!uname || !pwd) {
    msg.style.color = "red";
    msg.textContent = "Please fill in all fields.";
    return;
  }

  if (registeredUser && uname === registeredUser.username && pwd === registeredUser.password) {
    // Login success
    msg.style.color = "green";
    msg.textContent = `Welcome, ${uname}!`;

    setTimeout(() => {
      document.getElementById('signinModal').style.display = "none";
      msg.textContent = "";
      showWelcome(uname);
    }, 1500);
  } else {
    msg.style.color = "red";
    msg.textContent = "Invalid username or password.";
  }
};

// Display welcome message and set profile icon
function showWelcome(uname) {
  const profileIcon = document.getElementById('profileIcon');
  profileIcon.textContent = `Welcome, ${uname}`;
  profileIcon.style.cursor = "default";

  profileIcon.onclick = function() {
    const confirmLogout = confirm("Do you want to log out?");
    if (confirmLogout) {
      profileIcon.textContent = "👤";
      profileIcon.style.cursor = "pointer";
      profileIcon.onclick = () => {
        document.getElementById('signinModal').style.display = "flex";
      };
      registeredUser = null; // Clear saved credentials on logout
      alert("Logged out successfully.");
    }
  };
}


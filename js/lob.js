// look for a prime with more than ceil(1312000*log(29)/log(10)) digits aka 1,918,667
// you can find ~600 prime numbers on this website that fit that criteria
// https://t5k.org/primes/lists/all.txt
// https://en.wikipedia.org/wiki/List_of_largest_known_primes_and_probable_primes
// in the future if you want to work out the minimum number of digits you need use this formula
// ceil(n*log(NUMBER_OF_CHARACTERS)/log(10))
// const p = 2n**6972593n-1n;// 2^6972593-1 is a prime number with 2,100,000 digits
// this prime number was found in 1999 which mean it this could technically be the prime number used in the website version given they used a simlar algorithm
// var pInv = 0n; // modular inverse of p mod n, will be calculated later
// In this case it has been pre-calculated for us to save computation time


// Source - https://stackoverflow.com/a/1431113
// Posted by Cem Kalyoncu, modified by community. See post 'Timeline' for change history
// Retrieved 2026-07-19, License - CC BY-SA 4.0

String.prototype.replaceAt = function(index, replacement, length = replacement.length) {
    return this.substring(0, Number(index)) + replacement + this.substring(Number(index) + length);
}

class LibraryOfBabel {
    // Book constraints
    static #PAGES = 410n;
    static #LINES_PER_PAGE = 40n;
    static #CHARACTERS_PER_LINE = 80n;
    static #CHARACTERS_PER_PAGE = this.#CHARACTERS_PER_LINE * this.#LINES_PER_PAGE; // 3200 characters per page
    static #CHARACTERS =  "abcdefghijklmnopqrstuvwxyz ,.";
    static #NUMBER_OF_CHARACTERS = BigInt(this.#CHARACTERS.length);
    // Room constraints
    static #WALLS_PER_ROOM = 4n;
    static #SHELVES_PER_WALL = 5n;
    static #VOLUMES_PER_SHELF = 32n;
    
    #p;
    #pInv;
    static #n = this.#NUMBER_OF_CHARACTERS**(this.#PAGES * this.#CHARACTERS_PER_PAGE);;
    
    // enter a prime number, ideally one where p > n
    constructor(p, pInv = null) {
        this.#p = p;
        this.#pInv = pInv;
        if (this.#pInv === null) {// find the modular inverse of p mod n, if not provided
            this.#pInv = this.#modInverse(this.#p, LibraryOfBabel.#n);
        }
    }

    // Extended Euclidean Algorithm to find modular inverse
    #modInverse(p, n) {
        let [a, b] = [p, n];
        let [x0, x1] = [1n, 0n];

        while (b !== 0n) {
            let q = a / b;
            [a, b] = [b, a % b];
            [x0, x1] = [x1, x0 - q * x1];
        }

        // Ensure positive result
        return (x0 + n) % n;
    }
    
    // Psudo-random bijective set generator
    #findI(k, pInv, n) {
        return (k * pInv) % n;
    }

    #findK(i, p , n) {
        return (i * p) % n;
    }
    
    // i = ((roomIndex * WALLS_PER_ROOM + wallIndex) * SHELVES_PER_WALL + shelfIndex) * VOLUMES_PER_SHELF + volumeIndex
    // i = volumeIndex + shelfIndex * (VOLUMES_PER_SHELF) + wallIndex * (VOLUMES_PER_SHELF * SHELVES_PER_WALL) + roomIndex * (VOLUMES_PER_SHELF * SHELVES_PER_WALL * WALLS_PER_ROOM)
    // room index = i / (WALLS_PER_ROOM * SHELVES_PER_WALL * VOLUMES_PER_SHELF)
    // wall index = (i / (SHELVES_PER_WALL * VOLUMES_PER_SHELF)) % WALLS_PER_ROOM
    // shelf index = (i / VOLUMES_PER_SHELF) % SHELVES_PER_WALL
    // volume index = i % VOLUMES_PER_SHELF

    // mixed radix number system
    // https://en.wikipedia.org/wiki/Mixed_radix

    // mixed radix unflatten
    #deriveLocation(i) {
        const roomIndex = i / (LibraryOfBabel.#WALLS_PER_ROOM * LibraryOfBabel.#SHELVES_PER_WALL * LibraryOfBabel.#VOLUMES_PER_SHELF);
        const wallIndex = (i / (LibraryOfBabel.#SHELVES_PER_WALL * LibraryOfBabel.#VOLUMES_PER_SHELF)) % LibraryOfBabel.#WALLS_PER_ROOM;
        const shelfIndex = (i / LibraryOfBabel.#VOLUMES_PER_SHELF) % LibraryOfBabel.#SHELVES_PER_WALL;
        const volumeIndex = i % LibraryOfBabel.#VOLUMES_PER_SHELF;
        return { roomIndex, wallIndex, shelfIndex, volumeIndex };
    }

    // mixed radix flatten
    #deriveIndex(roomIndex, wallIndex, shelfIndex, volumeIndex) {
        return ((roomIndex * LibraryOfBabel.#WALLS_PER_ROOM + wallIndex) * LibraryOfBabel.#SHELVES_PER_WALL + shelfIndex) * LibraryOfBabel.#VOLUMES_PER_SHELF + volumeIndex;
    }

    #generatePage(k, pageNumber) {
        const basePowPage = LibraryOfBabel.#NUMBER_OF_CHARACTERS ** LibraryOfBabel.#CHARACTERS_PER_PAGE;
        const pageChars = Number(LibraryOfBabel.#CHARACTERS_PER_PAGE);
        const pageLines = Number(LibraryOfBabel.#LINES_PER_PAGE);
        const charsPerLine = Number(LibraryOfBabel.#CHARACTERS_PER_LINE);

        const pagesRemaining = LibraryOfBabel.#PAGES - 1n - pageNumber;
        const shift = basePowPage ** pagesRemaining;
        const pageBlock = (k / shift) % basePowPage;
        

        let temp = pageBlock;
        const charsArr = new Array(pageChars);
        for (let pos = pageChars - 1; pos >= 0; pos--) {
            const digit = temp % LibraryOfBabel.#NUMBER_OF_CHARACTERS;
            charsArr[pos] = LibraryOfBabel.#CHARACTERS[Number(digit)];
            temp = temp / LibraryOfBabel.#NUMBER_OF_CHARACTERS;
        }

        const lines = [];
        for (let i = 0; i < pageLines; i++) {
            const start = i * charsPerLine;
            lines.push(charsArr.slice(start, start + charsPerLine).join(''));
        }
        return lines.join('\n');
    }

    #randomNumber(digits) {
        var number = [];
        for (let i = 0; i < digits-1; i++) {
            number[i] = Math.floor(Math.random()*10);
        }
        return BigInt(number.join(''));
    }

    static #hexTruncate(hex) {
        if (hex.length > 39 ) {
            hex = hex.substring(0, 39) + "...";
        }
        return hex;
    }

    #validText(text) {
        for (let i = 0; i < text.length; i++) {
            if (LibraryOfBabel.#CHARACTERS.indexOf(text[i]) == -1) return false;
        }
        return (text.length < LibraryOfBabel.#CHARACTERS_PER_PAGE);
    }

    #base29ToBase10(str) {
        var base10Val = 0n;
        for (let i = 0; i < str.length; i++) {
            base10Val = (base10Val * LibraryOfBabel.#NUMBER_OF_CHARACTERS) + BigInt(LibraryOfBabel.#CHARACTERS.indexOf(str[i]));
        }
        return base10Val;
    }

    #randomBigInt(digits) {
        var number = [];
        for (let i = 0; i < digits-1; i++) {
            number[i] = Math.floor(Math.random()*10);
        }
        return BigInt(number.join(''));
    }
    
    static #base36ToDecimalBigInt(base36Str) {
        return [...base36Str.toLowerCase()].reduce((acc, digit) => {
            const value = parseInt(digit, 36);
            return acc * 36n + BigInt(value);
        }, 0n);
    }
    
    static validInput(input, min, max, inBase36 = false) {
        if (inBase36) {
            input = LibraryOfBabel.#base36ToDecimalBigInt(input);
        } else {
            input = BigInt(input);
        }
        return (min < input && input < max);
    }

    // browsing functions

    browse(hex, wall, shelf, volume, page) {
        const i = this.#deriveIndex(hex, wall, shelf, volume);
        const k = this.#findK(i, this.#p, LibraryOfBabel.#n);
        const text = this.#generatePage(k, page);
        return { hex: hex, wall: wall, shelf: shelf, volume: volume, page: page, text: text };
    }

    random() {
        const i = this.#randomNumber(LibraryOfBabel.#n.toString().length);
        const k = this.#findK(i, this.#p, LibraryOfBabel.#n);
        const location = this.#deriveLocation(i);
        const page = BigInt(Math.floor(Math.random()*Number(LibraryOfBabel.#PAGES)));
        const text = this.#generatePage(k, page);
        return { hex: location.roomIndex, wall: location.wallIndex, shelf: location.shelfIndex, volume: location.volumeIndex, page: page, text: text };
    }

    search(searchText) {
        searchText = searchText.toLowerCase();

        const page = BigInt(Math.floor(Math.random() * Number(LibraryOfBabel.#PAGES)));
        // const page = LibraryOfBabel.#PAGES-1n;
        var hex = 0n, wall = 0n, shelf = 0n, volume = 0n;

        if (!this.#validText(searchText)) {
            console.log("The incorrect search. (use only the a-z space ,. characters and must be maximum of 3200 characters long) ");
            return;
        }

        // 1. Convert search text to base10 (faster than converting entire string)
        const searchBase10 = this.#base29ToBase10(searchText);
        const searchLength = BigInt(searchText.length);
        
        // 2. Generate random text and convert to base10
        var k = this.#randomBigInt(LibraryOfBabel.#n.toString().length);

        // 3. Insert search text at random position using arithmetic (avoids reconverting entire string)
        var randomOffset = BigInt(Number((LibraryOfBabel.#PAGES-page) * LibraryOfBabel.#CHARACTERS_PER_PAGE) - Math.floor(Math.random()*(Number(LibraryOfBabel.#CHARACTERS_PER_PAGE)-searchText.length)));
        const multiplier = LibraryOfBabel.#NUMBER_OF_CHARACTERS ** (searchLength + randomOffset);
        const divisor = LibraryOfBabel.#NUMBER_OF_CHARACTERS ** randomOffset;
        const highPart = k / multiplier;
        const lowPart = k % divisor;
        k = highPart * multiplier + searchBase10 * divisor + lowPart;

        // 4. Use modular arithmetic to find i
        const i = this.#findI(k, this.#pInv, LibraryOfBabel.#n);
        const location = this.#deriveLocation(i);

        // 5. underline search text
        var text = this.#generatePage(k, page);
        var underline = `\u001b[4m${searchText}\u001b[0m`;
        const underlineStart = "\u001b[4m";
        const underlineEnd = "\u001b[0m";

        var underlineIndex = text.indexOf(searchText);
        if (underlineIndex != -1) {
            text = text.replaceAt(underlineIndex, underline, searchText.length);
        } else {
            text = text.split("\n");
            // compute start/end line and column using charactersPerLine (chars per line)
            const startLine = Number(((LibraryOfBabel.#PAGES-page) * LibraryOfBabel.#CHARACTERS_PER_PAGE - randomOffset - BigInt(searchText.length)) / LibraryOfBabel.#CHARACTERS_PER_LINE);
            const startCol = Number(((LibraryOfBabel.#PAGES-page) * LibraryOfBabel.#CHARACTERS_PER_PAGE - randomOffset - BigInt(searchText.length)) % LibraryOfBabel.#CHARACTERS_PER_LINE);
            const endOffset = ((LibraryOfBabel.#PAGES-page) * LibraryOfBabel.#CHARACTERS_PER_PAGE - randomOffset - BigInt(searchText.length)) + BigInt(searchText.length);
            const endLine = Number(endOffset / LibraryOfBabel.#CHARACTERS_PER_LINE);
            const endCol = Number(endOffset % LibraryOfBabel.#CHARACTERS_PER_LINE);

            text[startLine] = text[startLine].slice(0, startCol) + underlineStart + text[startLine].slice(startCol);
            text[endLine] = text[endLine].slice(0, endCol) + underlineEnd + text[endLine].slice(endCol);

            text = text.join("\n");
        }

        return { hex: location.roomIndex, wall: location.wallIndex, shelf: location.shelfIndex, volume: location.volumeIndex, page: page, text: text };
    }

    static formatPage(text, hex, wall, shelf, volume, page, truncateHex = true) {
        hex = (hex+1n).toString(36);
        if (truncateHex) {
            hex = LibraryOfBabel.#hexTruncate(hex);
        }
        return `${hex}-w${wall+1n}-s${shelf+1n}-v${volume+1n}-p${page+1n}\n================================================================================\n${text}\n================================================================================\n`;
    }
}

// const lob = new LibraryOfBabel(p, pInv);
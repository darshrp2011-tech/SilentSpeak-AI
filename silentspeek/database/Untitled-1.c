#include <stdio.h> #include <string.h>
#include <ctype.h>

// Size of the Playfair matrix #define SIZE 5
// Function to initialize the Playfair matrix with the given key void initializeMatrix(char key[], char matrix[SIZE][SIZE]) {
int i, j, k;
char keyTable[26] = {0};



// Initialize keyTable to check duplicate characters for (k = 0; k < strlen(key); k++) {
keyTable[key[k] - 'A'] = 1;

}

char currentChar = 'A';

// Fill the matrix with the key for (i = 0; i < SIZE; i++) {
for (j = 0; j < SIZE; ) {

if (keyTable[currentChar - 'A'] != 1) { matrix[i][j] = currentChar; keyTable[currentChar - 'A'] = 1; j++;
}

currentChar++;

}

}

}



// Function to find the position of a character in the matrix

void findPosition(char matrix[SIZE][SIZE], char ch, int *row, int *col) {


int i, j;

for (i = 0; i < SIZE; i++) { for (j = 0; j < SIZE; j++) {
if (matrix[i][j] == ch) {

*row = i;

*col = j; return;
}

}

}

}

// Function to apply Playfair encryption

void encrypt(char matrix[SIZE][SIZE], char plaintext[]) { int i, len = strlen(plaintext);
char encryptedText[len]; for (i = 0; i < len; i += 2) {
int row1, col1, row2, col2

// Find positions of the characters in the matrix findPosition(matrix, plaintext[i], &row1, &col1); findPosition(matrix, plaintext[i + 1], &row2, &col2);
// Same row, shift columns to the right if (row1 == row2) {
// Input key from the user

printf("Enter the key (uppercase letters): "); scanf("%s", key);


// Input plaintext from the user

printf("Enter the plaintext (uppercase letters): "); scanf("%s", plaintext);


// Remove spaces from the plaintext char sanitizedPlaintext[100];
int j = 0;

for (int i = 0; plaintext[i] != '\0'; i++) { if (isalpha(plaintext[i])) {
sanitizedPlaintext[j++] = toupper(plaintext[i]);

}

}

sanitizedPlaintext[j] = '\0';



// Create the Playfair matrix char matrix[SIZE][SIZE]; initializeMatrix(key, matrix);
// Encrypt the plaintext using the Playfair Cipher encrypt(matrix, sanitizedPlaintext);
return 0;

}


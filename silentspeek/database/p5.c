#include <stdio.h>
#include <string.h>
#include <ctype.h>

#define SIZE 5

// Function to initialize the Playfair matrix
void initializeMatrix(char key[], char matrix[SIZE][SIZE])
{
    int i, j, k;
    char keyTable[26] = {0};

    // Mark characters present in key
    for (k = 0; k < strlen(key); k++)
    {
        if (key[k] != 'J')
            keyTable[key[k] - 'A'] = 1;
    }

    char currentChar = 'A';

    for (i = 0; i < SIZE; i++)
    {
        for (j = 0; j < SIZE;)
        {
            if (currentChar == 'J')
            {
                currentChar++;
                continue;
            }

            if (keyTable[currentChar - 'A'] != 1)
            {
                matrix[i][j] = currentChar;
                keyTable[currentChar - 'A'] = 1;
                j++;
            }

            currentChar++;
        }
    }
}

// Function to find position of a character
void findPosition(char matrix[SIZE][SIZE], char ch, int *row, int *col)
{
    int i, j;

    if (ch == 'J')
        ch = 'I';

    for (i = 0; i < SIZE; i++)
    {
        for (j = 0; j < SIZE; j++)
        {
            if (matrix[i][j] == ch)
            {
                *row = i;
                *col = j;
                return;
            }
        }
    }
}

// Function to encrypt plaintext
void encrypt(char matrix[SIZE][SIZE], char plaintext[])
{
    int i, len = strlen(plaintext);
    char encryptedText[100];

    for (i = 0; i < len; i += 2)
    {
        int row1, col1, row2, col2;

        findPosition(matrix, plaintext[i], &row1, &col1);
        findPosition(matrix, plaintext[i + 1], &row2, &col2);

        // Same row
        if (row1 == row2)
        {
            encryptedText[i] = matrix[row1][(col1 + 1) % SIZE];
            encryptedText[i + 1] = matrix[row2][(col2 + 1) % SIZE];
        }
        // Same column
        else if (col1 == col2)
        {
            encryptedText[i] = matrix[(row1 + 1) % SIZE][col1];
            encryptedText[i + 1] = matrix[(row2 + 1) % SIZE][col2];
        }
        // Rectangle rule
        else
        {
            encryptedText[i] = matrix[row1][col2];
            encryptedText[i + 1] = matrix[row2][col1];
        }
    }

    encryptedText[len] = '\0';

    printf("\nEncrypted Text: %s\n", encryptedText);
}

int main()
{
    char key[100], plaintext[100];

    printf("Enter the key (uppercase letters): ");
    scanf("%s", key);

    printf("Enter the plaintext (uppercase letters): ");
    scanf("%s", plaintext);

    // Remove spaces and convert to uppercase
    char sanitizedPlaintext[100];
    int j = 0;

    for (int i = 0; plaintext[i] != '\0'; i++)
    {
        if (isalpha(plaintext[i]))
        {
            sanitizedPlaintext[j++] = toupper(plaintext[i]);
        }
    }

    // If odd length, add X
    if (j % 2 != 0)
    {
        sanitizedPlaintext[j++] = 'X';
    }

    sanitizedPlaintext[j] = '\0';

    char matrix[SIZE][SIZE];

    initializeMatrix(key, matrix);

    printf("\nPlayfair Matrix:\n");
    for (int i = 0; i < SIZE; i++)
    {
        for (int k = 0; k < SIZE; k++)
        {
            printf("%c ", matrix[i][k]);
        }
        printf("\n");
    }

    encrypt(matrix, sanitizedPlaintext);

    return 0;
}
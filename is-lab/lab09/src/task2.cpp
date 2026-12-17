// Include the C library for printf and fgets
#include <cstdio>

// Start the main function
int main() {
    // Create a character array to hold one line of input
    char input[100];
    // Ask the user to enter some text
    printf("Enter text: ");
    // Read at most 99 characters, so the array cannot overflow
    fgets(input, sizeof(input), stdin);
    // Safe: the format string is fixed and input is treated only as data
    printf("%s", input);
    // End the program successfully
    return 0;
}

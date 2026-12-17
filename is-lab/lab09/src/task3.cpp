#include <cstdarg>
#include <cstdio>
#include <iostream>
#include <string>
using namespace std;

// Tell the compiler that this function behaves like printf:
// parameter 1 is the format string, formatted arguments start at 2
void logMessage(const char* fmt, ...) __attribute__((format(printf, 1, 2)));

void logMessage(const char* fmt, ...) {
    va_list args;
    va_start(args, fmt);
    vprintf(fmt, args);
    va_end(args);
    printf("\n");
}

int main() {
    string user;
    cout << "Enter text: ";
    getline(cin, user);
    // Safe: constant format string, user data passed as an argument
    logMessage("User input: %s", user.c_str());
    // UNSAFE (do not enable yet): user data used as the format string
    // logMessage(user.c_str());
    return 0;
}

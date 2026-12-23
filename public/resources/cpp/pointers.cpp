#include <iostream>
int main() {
    int a[] = {2, 5, 8};
    const int* p = a;
    for (int i = 0; i < 3; ++i) {
        // p + i 指向第 i 个元素，*(p+i) 等于 a[i]
        std::cout << *(p + i) << ' ';
    }
    std::cout << '\n'; // 2 5 8
}

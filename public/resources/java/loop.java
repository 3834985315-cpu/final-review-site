class Sum {
    public static void main(String[] args) {
        int[] values = {4, -1, 3};
        int sum = 0;
        for (int v : values) {
            if (v > 0) sum += v;
        }
        System.out.println(sum); // 7
    }
}

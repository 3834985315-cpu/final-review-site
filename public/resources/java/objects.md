# 面向对象三大特性

## 封装
把余额设为 private，通过 deposit 方法存款。方法里判断金额是否为正数，集中维护规则。

## 继承
StudentAccount extends Account 表示学生账户是一种账户，可以复用父类可访问的方法。

## 多态
当 Account a = new StudentAccount() 时，若子类重写了实例方法 fee()，调用 a.fee() 会执行学生账户的实现。编译时先检查 Account 是否提供该方法。

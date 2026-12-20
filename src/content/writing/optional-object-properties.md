---
title: "Succinct/concise syntax for optional object keys in ES6"
seoTitle: "Optional Object Keys in ES6 — Amr Elsekilly"
description: "Did you ever need to type a condition to add a new key to your JS object? This article has a clean ES6 shortcut for you."
pubDate: 2021-03-06
heroImage: "/images/writing/optional-object-properties/js.jpeg"
tags: ["JavaScript", "ES6"]
legacySlug: "Succinctconcise-syntax-for-optional-object-keys-in-ES6"
lang: "en"
---

## Introduction

Sometimes you're creating a JavaScript object to send in a network request for example and you want to add a property if a specific condition is met. In the past we had to use conditions to do that, but ES6 gave us a shortcut using the spread operator.

## Problem

You want to send the `data` object in an HTTP request, and if the `gender` property is provided you want to attach it to the `data` object. Otherwise, you want to omit it.

```javascript
const data = {
  first_name: 'Joe',
  last_name: 'Doe'
}
```

## Old Solution

In the past, you would need to use an `if` condition to check if the property has a value before adding it to the `data` object:

```javascript
const data = {
  first_name: 'Joe',
  last_name: 'Doe'
}

const gender = 'male'

if (gender) {
  data.gender = gender
}

console.log(data)
// {
//   first_name: 'Joe',
//   last_name: 'Doe',
//   gender: 'male'
// }
```

Obviously, this required multiple lines of code to add that simple property to the JS object.

### ES6 Solution

In ES6, you can use the spread operator to add the key/property to the JS object if it exists, and omit it if it doesn't:

```javascript
const gender = 'male'

const data = {
  first_name: 'Joe',
  last_name: 'Doe',
  ...(gender && { gender })
}

console.log(data)
// {
//   first_name: 'Joe',
//   last_name: 'Doe',
//   gender: 'male'
// }
```

This is the abstract pattern for optional key addition in ES6:

```javascript
const yourObject = {
  ...(condition && { keyName: value })
}
```

## Conclusion

I hope this small JavaScript shortcut keeps your objects cleaner and easier to read.

# 1.3.0 -> 1.3.1

* State changes no longer update an element that is not on the page. It is rendered with the newest state when it is added again.
* Elements that become empty in the template lose their old children, even when those have no text, like `<img>`. This includes the content that was passed to the `<slot>` of a component.

# 1.2 -> 1.3

* `Wcs` extends `Wc` and now renders. Before, it only attached a shadow root.
* Attributes and event handlers are updated on elements without children, like `<input>` and `<img>`.
* Attributes that did not change are no longer removed and set again, so `attributeChangedCallback()` is only called for changes.
* A `null` event handler removes the previous one.
* `ref=`, `p:` and `on` bindings inside of nested components are not touched by the parent.

# 1.0 -> 1.1

* Removed `Wc.onSetup()` - use `constructor()` instead.
* Removed `this.effect()` and split into tree-shakeable code. `import { Effects }` instead and use `this.effects = new Effects(); this.effects.add(getter, onChanges);` and in your `onUpdate()` add `this.effects.check()`;
* For minification, `Parsed.prototype.append()` is now `Parsed.prototype.a()`.
* Binding of functions passed to `html` now happens automatically in `Wc`. If you are using `html` and `apply` yourself, look at `Parsed.prototype.b()` ("b" is for bind.)

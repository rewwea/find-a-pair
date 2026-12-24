;; Точность в процентах, округление до ближайшего целого.
(module
  (func (export "accuracy") (param $pairs i32) (param $moves i32) (result i32)
    (if (result i32) (i32.eqz (local.get $moves))
      (then (i32.const 0))
      (else
        (i32.div_u
          (i32.add (i32.mul (local.get $pairs) (i32.const 100))
                   (i32.div_u (local.get $moves) (i32.const 2)))
          (local.get $moves))))))

import { Fragment } from "react";
import { dial, phoneNumbers } from "../config";

export default function PhoneLinks({ itemProp }: { itemProp?: string }) {
  return phoneNumbers.map((number, index) => (
    <Fragment key={number}>
      {index > 0 && " | "}
      <a href={dial(number)} itemProp={itemProp}>{number}</a>
    </Fragment>
  ));
}

import { gql } from '@apollo/client';

export const PUBLISH_MOVEMENT = gql`
  mutation PublishMovement($id: ID!, $name: String!, $type: String!, $accuracy: Int, $power: Int, $pp: Int) {
    publishMovement(id: $id, name: $name, type: $type, accuracy: $accuracy, power: $power, pp: $pp) {
      id
      name
      type
      accuracy
      power
      pp
    }
  }
`;
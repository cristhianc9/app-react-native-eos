import { gql } from '@apollo/client';

export const MOVEMENT_PUBLISHED = gql`
  subscription MovementPublished {
    movementPublished {
      id
      name
      type
      accuracy
      power
      pp
    }
  }
`;
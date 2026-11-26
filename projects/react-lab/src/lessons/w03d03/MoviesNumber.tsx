type MoviesNumberProp = {
  count: number;
};

const MoviesNumber = ({ count }: MoviesNumberProp) => {
    if (count > 1) {
        return <p>{count} ταινίες</p>;
    }else if (count === 1) {
        return <p>{count} ταινία</p>;
    }
    return <p>Καμία ταινία</p>
    
};

export default MoviesNumber;
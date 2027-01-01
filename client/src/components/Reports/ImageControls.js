import React, {Component} from 'react';

class ImageControls extends Component {

  render() {
    return (
      <div>
        <p>Page {this.props.page} of {this.props.pages}</p>
        <button className="remove-button-style" onClick={this.props.getNextPage}>
          <div className="icon-bar-right">
            <a href="#"><i className="fa fa-arrow-right fa-5x"></i></a>
          </div>
        </button>
        <button className="remove-button-style" onClick={this.props.getPreviousPage}>
          <div className="icon-bar-left">
            <a href="#"><i className="fa fa-arrow-left fa-5x"></i></a>
          </div>
        </button>
        {this.props.getResults()}
      </div>
    )
  }
}

export default ImageControls;
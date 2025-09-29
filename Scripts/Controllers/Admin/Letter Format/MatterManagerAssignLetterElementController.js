(function () {
    'use strict';
    lssMvcApp.controllerProvider.register('MatterManagerLetterElementsCtrl', MatterManagerLetterElementsCtrl);
    MatterManagerLetterElementsCtrl.$inject = ['$scope', 'commonLssService'];


    function MatterManagerLetterElementsCtrl($scope, commonLssService) {

        updateTokens();

        commonLssService.setTitle("Matter Manager Letter");

        $("#footer").hide();

        $(".vwpanel-close").click(function () {
            $("#footer").show();

        });

       // $scope.Labels = GetScreenLocalizationLabels("AdminMatterAssignAddEditElements");
        $scope.Labels = commonLssService.getCurrentLabels();

        var _envid = commonLssService.getLetterFormatState()._envid; 
        console.log(commonLssService.getLetterFormatState().LetterTypeLobId);
        $scope.ElementData = [];
        $scope.objDataOtherTitle = [];
        var dataVals = []; // Will contain the list of Element ID and Div Lob combination already present in DB
        var dataValsDivLob = []; // Track the elements to be displayed for this Div LOb ID
        var _elementDivLobId = commonLssService.getLetterFormatState().LetterTypeLobId;;
        var _empId = localStorageService.get("userProfileData").EmployeeId;

        // Fetch All elements data
        $.ajax({
            url: getCMFirmAssignLetterElementsDataAllAPI,
            dataType: "json",
            data: {
                iEnvid: _envid,
            },
            async: false,
            cache: false,
            success: function (result) {
                $scope.objData = result;
            },
            error: function (result) {
            }


        });


        // Calculate Other Title/ Element Title Value for each element
        angular.forEach($scope.objData, function (value, key) {
           
            var _OtherElementTitle = '';
            if (value.ElementName == 'SALUTATION') { // Other element title for Salutation dropdown
                if (value.ElementTitle != '') {
                    if (value.IncludedIndicator == true && value.LetterTypeDivLobId == _elementDivLobId) {
                        if (value.ElementTitle.toUpperCase() == 'CLAIM REP') {
                            value.ElementTitle = 'Claim Rep';
                        }
                        else if (value.ElementTitle.toUpperCase() == 'LOGGED ON USER') {
                            value.ElementTitle = 'Logged On User';
                        }
                        else {
                            _OtherElementTitle = value.ElementTitle;
                            value.ElementTitle = 'Other';

                        }
                    }
                }
                else {
                    if (value.DefaultElementTitle.toUpperCase() == 'CLAIM REP') {
                        value.ElementTitle = 'Claim Rep';
                    }
                    else if (value.DefaultElementTitle.toUpperCase() == 'LOGGED ON USER') {
                        value.ElementTitle = 'Logged On User';
                    }
                    else {
                        value.ElementTitle = 'Other';
                        _OtherElementTitle = value.DefaultElementTitle;
                    }

                }
            }
            else {
                if (value.ElementTitle != '') {
                    if (!(value.IncludedIndicator == true && value.LetterTypeDivLobId == _elementDivLobId)) {
                        value.ElementTitle = value.DefaultElementTitle;
                    }
                }
                else {
                    value.ElementTitle = value.DefaultElementTitle;
                }

            }
            $scope.objDataOtherTitle.push({
                ElementNameID: value.ElementNameID,
                ElementName: value.ElementName,
                DefaultElementTitle: value.DefaultElementTitle,
                ElementTitle: value.ElementTitle,
                IncludedIndicator: value.IncludedIndicator,
                LetterTypeDivLobId: value.LetterTypeDivLobId,
                OtherElementTitle: _OtherElementTitle
            });
           
            // Insert in the list of Element ID and Div Lob combination already present in DB
            dataVals.push(value.ElementNameID + ':' + value.LetterTypeDivLobId); 

        });


        // Filter all _elementDivLobId specific records
        angular.forEach($scope.objDataOtherTitle, function (value, key) {
        
            if (value.LetterTypeDivLobId == _elementDivLobId || value.LetterTypeDivLobId == 0) {
                $scope.ElementData.push({
                    ElementNameID: value.ElementNameID,
                    ElementName: value.ElementName,
                    DefaultElementTitle: value.DefaultElementTitle,
                    ElementTitle: value.ElementTitle,
                    IncludedIndicator: value.IncludedIndicator,
                    LetterTypeDivLobId: value.LetterTypeDivLobId,
                    OtherElementTitle: value.OtherElementTitle
                });

                // Insert in the list of Elements to be displayed on screen for this Div Lob ID.
                dataValsDivLob.push(value.ElementNameID + ':' + value.LetterTypeDivLobId); 
            }
            else if (value.LetterTypeDivLobId != _elementDivLobId) {

                if ((dataVals.indexOf(value.ElementNameID + ':' + _elementDivLobId) < 0) &&     // We don't have this element ID for this DIV LOb ID before Insertion 
                    (dataValsDivLob.indexOf(value.ElementNameID + ':' + _elementDivLobId) < 0)) // And We haven't inserted this element for this DIV LOb ID yet
                {
                    $scope.ElementData.push({
                        ElementNameID: value.ElementNameID,
                        ElementName: value.ElementName,
                        DefaultElementTitle: value.DefaultElementTitle,
                        ElementTitle: value.ElementTitle,
                        IncludedIndicator: false,
                        LetterTypeDivLobId: _elementDivLobId,
                        OtherElementTitle: value.OtherElementTitle
                    });

                    // Add this element in the Inserted list and hence will be displayed on screen
                    // If any element is declared for One DIV Lob , it should be displayed on the screen on each of the Div Lobs
                    dataValsDivLob.push(value.ElementNameID + ':' + _elementDivLobId); 
                }

            }


        })


        // Save elements fields
        $scope.SaveElements = function () {
            var strUpdate = '';

            // Prepare update element string
            angular.forEach($scope.ElementData, function (value, key) {

                if (value.IncludedIndicator == true) {

                    if (value.ElementName != "SALUTATION") {
                        strUpdate = strUpdate + value.ElementNameID + '~' + value.ElementTitle + '^';
                    }
                    else {
                        if (value.ElementTitle == 'Other') {
                            strUpdate = strUpdate + value.ElementNameID + '~' + value.OtherElementTitle + '^';
                        }
                        else {
                            strUpdate = strUpdate + value.ElementNameID + '~' + value.ElementTitle + '^';
                            value.OtherElementTitle = '';
                        }

                    }

                }

            });
            // Call Save method
            $.ajax({
                url: insertUpdateCMFirmAssignLetterElementsAPI,
                dataType: "json",
                data: {
                    iEnvid: _envid,
                    sData: strUpdate,
                    iEmpId: _empId,
                    letterTypeDivLobId: _elementDivLobId
                },
                async: false,
                cache: false,
                success: function (result) {
                    //bootbox.alert({
                    //    message: $scope.Labels.SuccessMsgDataSaved, title: "Success"
                    //});
                    showLssNotification('', $scope.Labels.SuccessMsgDataSaved, 'success');
                },
                error: function (result) {
                }


            });
        };

        // Return to View Para Page
        $scope.ReturnViewPara = function () {
            $("#footer").show();
            commonLssService.LetterPanelId = 'ViewPara';
            commonLssService.setLetterFormatState({ LetterTypeLobId: _elementDivLobId, _envid: _envid });
        };

    }



})();

lssMvcApp.controllerProvider.register("DamageAssessmentCtrl", ['$scope', '$controller', '$parse', '$http', 'commonLssService', function ($scope, $controller, $parse, $http, commonLssService) {
    updateTokens();

    commonLssService.setTitle("Damage Assessment");

    // $scope.Labels = GetScreenLocalizationLabels("DamageAssessment");
    $scope.Labels = commonLssService.getCurrentLabels();

    var EnvId = localStorageService.get("userProfileData").EnvId;
    var MatterId = localStorageService.get("MatterId");
    var MatterOccId = localStorageService.get("_matOccId");
    var ClaimantId = -1;
    var validDate = false;
    var oldDOB = '';
    var dataChanged = false;

    //load Claimant dropdown
    $scope.ClaimantList = {
        type: "json",
        async: true,
        transport: {
            read: function (options) {
                $.ajax({
                    url: GetClaimantsAPI,
                    data: {
                        envId: EnvId,
                        matterId: MatterId
                    },
                    dataType: "json",
                    success: function (result) {
                        options.success(result);
                        if (result === null) {
                            DisableAllControls();
                        }
                        else {
                            //Set Claimant data
                            SetDamageAssessmentData();
                        }
                    },
                    error: function (result) {
                        options.error(result);
                    }
                });
            }
        }
    };

    $("#DateofBirth").blur(function () {
        $scope.CalculateAge();
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    });


    $("#DateofBirth").keypress(function (e) {
        dataChanged = true;
        var keycode = evt.charCode || evt.keyCode;

        var dateLen = $('#' + this.id).val().length;
        if (dateLen >= 10) return false;

        if (keycode == 8 || keycode == 9 || (keycode >= 47 && keycode <= 57) || keycode == 46 || keycode == 37 || keycode == 39 || keycode == 191) { // 8-Backspace, 9-Tab, 48To57- 0 to 9, 46-Del, 37 & 39 - arrow keys, 191-forward slash
            return true;
        } else {
            return false;
        }
    });

    $scope.CalculateAge = function () {
        var dateVal = $("#DateofBirth").val();
        var inputDate = kendo.parseDate(dateVal, "MM/dd/yyyy");
        if (!inputDate) {
            //bootbox.dialog({
            //    message: $scope.Labels.InvalidDOB,
            //    title: $scope.Labels.DAMsgTitle,
            //    buttons: {
            //        Ok: {
            //            label: "Ok"
            //        }
            //    }
            //});
            showLssNotification('', $scope.Labels.InvalidDOB, 'warning');
            $scope.DAData.Age = 0;
            validDate = false;
        }
        else {
            var today = new Date();
            var selectedDOB = new Date(inputDate);
            var age = today.getFullYear() - selectedDOB.getFullYear();
            var m = today.getMonth() - selectedDOB.getMonth();
            if (m < 0 || (m === 0 && today.getDate() < selectedDOB.getDate())) {
                age--;
            }

            if (age >= 0) {
                validDate = true;
                $scope.DAData.Age = age;
            }
            else {
                //bootbox.dialog({
                //    message: $scope.Labels.HigherDOB,
                //    title: $scope.Labels.DAMsgTitle,
                //    buttons: {
                //        Ok: {
                //            label: "Ok"
                //        }
                //    }
                //});
                 showLssNotification('', $scope.Labels.HigherDOB, 'warning');
                validDate = false;
                $scope.DAData.DateOfBirth = today;
            }
        }
        //$scope.$apply();
    };

    function formatDAData() {
        for (i = 0; i < $scope.DAData.PreAccHistGross.length; i++)
            kendo.toString($scope.DAData.PreAccHistGross[i], 'n') = kendo.toString($scope.DAData.PreAccHistGross[i].toFixed(2), 'n');

        for (i = 0; i < $scope.DAData.PreAccHistNet.length; i++)
            $scope.DAData.PreAccHistNet[i] = kendo.toString($scope.DAData.PreAccHistNet[i].toFixed(2), 'n');

        for (i = 0; i < $scope.DAData.PostAccHistGross.length; i++)
            $scope.DAData.PostAccHistGross[i] = kendo.toString($scope.DAData.PostAccHistGross[i].toFixed(2), 'n');

        for (i = 0; i < $scope.DAData.PostAccHistNet.length; i++)
            $scope.DAData.PostAccHistNet[i] = kendo.toString($scope.DAData.PostAccHistNet[i].toFixed(2), 'n');

        $scope.DAData.PreAccHistGrossAvg = kendo.toString($scope.DAData.PreAccHistGrossAvg.toFixed(2), 'n');
        $scope.DAData.PreAccHistNetAvg = kendo.toString($scope.DAData.PreAccHistNetAvg.toFixed(2), 'n');
        $scope.DAData.PostAccHistGrossAvg = kendo.toString($scope.DAData.PostAccHistGrossAvg.toFixed(2), 'n');
        $scope.DAData.PostAccHistNetAvg = kendo.toString($scope.DAData.PostAccHistNetAvg.toFixed(2), 'n');

        $scope.DAData.ELEarningsPast = kendo.toString($scope.DAData.ELEarningsPast.toFixed(2), 'n');
        $scope.DAData.ELEarningsFuture = kendo.toString($scope.DAData.ELEarningsFuture.toFixed(2), 'n');
        $scope.DAData.ELMedicalPast = kendo.toString($scope.DAData.ELMedicalPast.toFixed(2), 'n');
        $scope.DAData.ELMedicalFuture = kendo.toString($scope.DAData.ELMedicalFuture.toFixed(2), 'n');
        $scope.DAData.ELPropertyLossAmount = kendo.toString($scope.DAData.ELPropertyLossAmount.toFixed(2), 'n');
        $scope.DAData.ELOtherLossAmount = kendo.toString($scope.DAData.ELOtherLossAmount.toFixed(2), 'n');
        $scope.DAData.TotalEconomicLoss = kendo.toString($scope.DAData.TotalEconomicLoss.toFixed(2), 'n');
        $scope.DAData.NeLPainAndSuffering = kendo.toString($scope.DAData.NeLPainAndSuffering.toFixed(2), 'n');
        $scope.DAData.NeLPuntitiveDamages = kendo.toString($scope.DAData.NeLPuntitiveDamages.toFixed(2), 'n');
        $scope.DAData.NeLConsortium = kendo.toString($scope.DAData.NeLConsortium.toFixed(2), 'n');
        $scope.DAData.NeLCourtImpFeesCosts = kendo.toString($scope.DAData.NeLCourtImpFeesCosts.toFixed(2), 'n');
        $scope.DAData.NeLPrejudgmentInterest = kendo.toString($scope.DAData.NeLPrejudgmentInterest.toFixed(2), 'n');
        $scope.DAData.NeLOtherAmount = kendo.toString($scope.DAData.NeLOtherAmount.toFixed(2), 'n');
    }

    function GetDAData() {
        $http({
            method: 'GET',
            cache: false,
            //async: false,
            url: GetDamageAssessmentAPI,
            dataType: "json",
            params: {
                envId: EnvId,
                claimantId: ClaimantId,
                matterId: MatterId,
                occId: MatterOccId
            }
        }).success(function (data) {
            if (data !== null) {
                $scope.DAData = data;
                formatDAData();
                oldDOB = '';
                if ($scope.DAData.DateOfBirth !== '')
                    oldDOB = $scope.DAData.DateOfBirth;
            }
        }).error(function (data) {
            showLssMessage($scope.Labels.DAMsgTitle, $scope.Labels.GetErrorMsg);

        });
    }

    function ClaimantComboOnChange() {
        SetDamageAssessmentData();
    }

    function DisableAllControls() {
        $(":input").attr("disabled", "disabled");
        $("#Save").attr("disabled", "disabled");
    }

    function SetDamageAssessmentData() {
        $('#cmbClaimant').data("kendoDropDownList").focus();
        ClaimantId = $('#cmbClaimant').data("kendoDropDownList").value();

        if (ClaimantId > -1) {
            //$scope.DAData.read();
            GetDAData();
            CalculateAverage("Pre", "Gross");
            CalculateAverage("Pre", "Net");
            CalculateAverage("Post", "Gross");
            CalculateAverage("Post", "Net");
            //$scope.OriginalDAData = angular.copy($scope.DAData);
        }
        else {
            DisableAllControls();
        }
    }

    $scope.SaveDAData = function () {
        var _dataRow = PrepareSaveData();
        $http({
            method: 'POST',
            cache: false,
            async: false,
            url: SaveDamageAssessmentAPI,
            dataType: "json",
            params: {
                envId: EnvId,
                empId: ClaimantId,
                dataRow: JSON.stringify(_dataRow)
            }
        }).success(function (data) {
            if (data !== null && data === 0) {
                //bootbox.dialog({
                //    message: $scope.Labels.SaveConfirmationMsg,
                //    title: $scope.Labels.DAMsgTitle,
                //    buttons: {
                //        Ok: {
                //            label: "Ok",
                //            callback: function () {
                //                $(".vwpanel").removeClass("slideInLeft").addClass("slideOutLeft");
                //            }
                //        }
                //    }
                //});
                showLssNotification('', $scope.Labels.SaveConfirmationMsg, 'success');
                $(".vwpanel").removeClass("slideInLeft").addClass("slideOutLeft");
            }
            else {
                showLssNotification('', $scope.Labels.SaveErrorMsg, 'Error');
                //showLssMessage($scope.Labels.DAMsgTitle, $scope.Labels.SaveErrorMsg);
            }
        }).error(function (data) {
            showLssNotification('', $scope.Labels.SaveErrorMsg, 'Error');
            //showLssMessage($scope.Labels.DAMsgTitle, $scope.Labels.SaveErrorMsg);
        });
    }

    $scope.flag = false;
    $scope.getMatterClaimants = function () {
        $http({
            method: 'GET',
            cache: false,
            //async: false,
            url: getMatterClaimantsAPI,
            dataType: "json",
            params: {
                envId: EnvId,
                _matterId: MatterId
            }
        }).success(function (data) {
            if (data !== null && data.Table.length > 0) {
                $scope.flag = true;
            }
        }).error(function (data) {
        });
    }

    $scope.getMatterClaimants();

    $scope.SaveDamageAssessment = function () {
        if ($scope.flag == false) {
            //bootbox.dialog({
            //    message: "Claimant does not exist for Matter ID : " + MatterId,
            //    title: $scope.Labels.DAMsgTitle,
            //    buttons: {
            //        Ok: {
            //            label: "Ok"
            //        }
            //    }
            //});
             showLssNotification('', "Claimant does not exist for Matter ID : " +MatterId, 'warning');
            return false;
        }
        $scope.CalculateAge();
        if (validDate) {
            bootbox.dialog({
                message: $scope.Labels.SubmitConfirmationMsg,
                title: $scope.Labels.DAMsgTitle,
                buttons: {
                    Yes: {
                        label: "Yes",
                        callback: function () {
                            $scope.SaveDAData();
                        }
                    },
                    No: {
                        label: "No"
                    }
                }
            });
        }
    }

    //START - calculate average on value change.
    $("input[type='text'][name^='PreAccHistGrossYear']").keyup(function () {
        dataChanged = true;
        CalculateAverage("Pre", "Gross");
    });

    $("input[type='text'][name^='PreAccHistNetYear']").keyup(function () {
        dataChanged = true;
        CalculateAverage("Pre", "Net");
    });

    $("input[type='text'][name^='PostAccHistGrossYear']").keyup(function () {
        dataChanged = true;
        CalculateAverage("Post", "Gross");
    });

    $("input[type='text'][name^='PostAccHistNetYear']").keyup(function () {
        dataChanged = true;
        CalculateAverage("Post", "Net");
    });

    $(".economic-losses input[type='text']").keyup(function () {
        dataChanged = true;
        var _ELEarningsPast = parseFloat($scope.DAData.ELEarningsPast === "" ? 0 : $scope.DAData.ELEarningsPast);
        var _ELEarningsFuture = parseFloat($scope.DAData.ELEarningsFuture === "" ? 0 : $scope.DAData.ELEarningsFuture);
        var _ELMedicalPast = parseFloat($scope.DAData.ELMedicalPast === "" ? 0 : $scope.DAData.ELMedicalPast);
        var _ELMedicalFuture = parseFloat($scope.DAData.ELMedicalFuture === "" ? 0 : $scope.DAData.ELMedicalFuture);
        var _ELPropertyLossAmount = parseFloat($scope.DAData.ELPropertyLossAmount === "" ? 0 : $scope.DAData.ELPropertyLossAmount);
        var _ELOtherLossAmount = parseFloat($scope.DAData.ELOtherLossAmount === "" ? 0 : $scope.DAData.ELOtherLossAmount);
        $scope.DAData.TotalEconomicLoss = (_ELEarningsPast + _ELEarningsFuture + _ELMedicalPast + _ELMedicalFuture + _ELPropertyLossAmount + _ELOtherLossAmount).toFixed(2);
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    });

    $(".non-economic-losses input[type='text']").change(function () {
        dataChanged = true;
    });

    $("input[type='text']").keypress(function (e) {
        dataChanged = true;
        var validChar = true;
        if (!e.target.id.includes("Desc")) { //Description field should accept all characters.
            var keycode = e.charCode || e.keyCode;
            if (e.target.id.includes("Expectancy")) {
                if (keycode == 9 || (keycode >= 48 && keycode <= 57)) { //allow Tab & numeric only
                    validChar = true;
                } else {
                    validChar = false;
                }
            }
            else { //for any other number input fields, allow Tab, numeric & decimal.
                if (keycode == 9 || keycode == 46 || (keycode >= 48 && keycode <= 57)) {
                    if (keycode == 46) {
                        if ($(this).val().indexOf('.') == -1) // first time decimal entry
                            validChar = true;
                        else
                            validChar = false;
                    }
                    else
                        validChar = true;
                } else {
                    validChar = false;
                }
            }
        }
        return validChar;
    });

    $("input[type='text']").blur(function () {
        if (!this.id.includes("Desc") && !this.id.includes("Expectancy")) {
            var num = parseFloat($(this).val());
            num = (num.toString() == 'NaN') ? 0 : num;
            var cleanNum = num.toFixed(2);
            $(this).val(cleanNum);
        }
    });

    function PrepareSaveData() {
        //var _ClaimantId = $('#cmbClaimant').data("kendoDropDownList").value();
        var earning_yr = (new Date($scope.DAData.DateOfBirth)).getFullYear();
        var dbAction = new String("U");
        if (oldDOB === '')
            dbAction = new String("I");

        var ClaimantEarningsHistory = [];
        var earning_yr, earnings_gross_amt, earnings_net_amt;
        for (i = 0; i <= 9; i++) {
            earning_yr = $scope.DAData.YearsLabel[i];
            if (i <= 4) {
                earnings_gross_amt = $scope.DAData.PreAccHistGross[i];
                earnings_net_amt = $scope.DAData.PreAccHistNet[i];
            }
            else {
                earnings_gross_amt = $scope.DAData.PostAccHistGross[i - 5]; // for 0 to 4 index
                earnings_net_amt = $scope.DAData.PostAccHistNet[i - 5];
            }
            ClaimantEarningsHistory.push({
                "DBAction": dbAction,
                "ClaimantId": new String(ClaimantId),
                "MatterId": new String(MatterId),
                "EarningYear": earning_yr,
                "EarningsGrossAmount": earnings_gross_amt,
                "EarningsNetAmount": earnings_net_amt
            });
        }

        var dRow = {
            "DBAction": dbAction,
            "ClaimantId": new String(ClaimantId),
            "MatterId": new String(MatterId),
            "LifeExpectancy": new String($scope.DAData.LifeExpectancy),
            "WorkLifeExpectancy": new String($scope.DAData.WorkLifeExpectancy),
            "ELEarningsPast": new String($scope.DAData.ELEarningsPast),
            "ELEarningsFuture": new String($scope.DAData.ELEarningsFuture),
            "ELMedicalPast": new String($scope.DAData.ELMedicalPast),
            "ELMedicalFuture": new String($scope.DAData.ELMedicalFuture),
            "ELPropertyLossAmount": new String($scope.DAData.ELPropertyLossAmount),
            "ELOtherLossAmount": new String($scope.DAData.ELOtherLossAmount),
            "ELPropertyLossDesc": new String($scope.DAData.ELPropertyLossDesc),
            "ELOtherLossDesc": new String($scope.DAData.ELOtherLossDesc),
            "NeLPainAndSuffering": new String($scope.DAData.NeLPainAndSuffering),
            "NeLPuntitiveDamages": new String($scope.DAData.NeLPuntitiveDamages),
            "NeLConsortium": new String($scope.DAData.NeLConsortium),
            "NeLCourtImpFeesCosts": new String($scope.DAData.NeLCourtImpFeesCosts),
            "NeLPrejudgmentInterest": new String($scope.DAData.NeLPrejudgmentInterest),
            "NeLOtherAmount": new String($scope.DAData.NeLOtherAmount),
            "NeLOtherDesc": new String($scope.DAData.NeLOtherDesc),
            "DateOfBirth": new String($scope.DAData.DateOfBirth),
            "DOBChanged": new String("true"),
            "ClaimantEarningsHistory": ClaimantEarningsHistory
        };

        return dRow;
    }

    function CalculateAverage(PreOrPost, GrossOrNet) {
        var numberOfFieldsEntered = 0;
        var fieldNamePrefix = "#";
        var total = 0.00;
        var average = 0.00;

        if (PreOrPost === "Pre") {
            if (GrossOrNet === "Gross")
                fieldNamePrefix += "PreAccHistGrossYear";
            else
                fieldNamePrefix += "PreAccHistNetYear";
        }
        else if (PreOrPost === "Post") {
            if (GrossOrNet === "Gross")
                fieldNamePrefix += "PostAccHistGrossYear";
            else
                fieldNamePrefix += "PostAccHistNetYear";
        }

        var fieldName = fieldNamePrefix;
        var fieldValue = 0.00;
        for (i = 1; i <= 5; i++) {
            fieldName = fieldNamePrefix + i.toString();
            fieldValue = $(fieldName).val();
            if (fieldValue > 0) {
                total += parseFloat(fieldValue);
                numberOfFieldsEntered++;
            }
        }
        if (numberOfFieldsEntered > 0)
            average = parseFloat(total / numberOfFieldsEntered).toFixed(2);

        //Set value
        if ($scope.DAData !== undefined) {
            if (PreOrPost === "Pre") {
                if (GrossOrNet === "Gross")
                    $scope.DAData.PreAccHistGrossAvg = average;
                else
                    $scope.DAData.PreAccHistNetAvg = average;
            }
            else if (PreOrPost === "Post") {
                if (GrossOrNet === "Gross")
                    $scope.DAData.PostAccHistGrossAvg = average;
                else
                    $scope.DAData.PostAccHistNetAvg = average;
            }
        }
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    }

    //END - calculate average on value change.

    $("#cmbClaimant").kendoDropDownList({
        dataTextField: "ClaimantName",
        dataValueField: "ClaimantID",
        dataSource: $scope.ClaimantList,
        //dataBound: ClaimantComboOnChange,
        change: ClaimantComboOnChange
    });

    $scope.CloseDAWindow = function () {
        if (dataChanged) {
            bootbox.dialog({
                message: $scope.Labels.SaveBeforeCloseMsg,
                title: $scope.Labels.DAMsgTitle,
                buttons: {
                    Yes: {
                        label: "Yes",
                        callback: function () {
                            $scope.CalculateAge();
                            if (validDate) {
                                $scope.SaveDAData();
                            }
                        }
                    },
                    No: {
                        label: "No",
                        callback: function () {
                            $(".vwpanel").removeClass("slideInLeft").addClass("slideOutLeft");
                        }
                    }
                }
            });
        }
        else
            $(".vwpanel").removeClass("slideInLeft").addClass("slideOutLeft");
    }
}]);
lssMvcApp.controllerProvider.register("DispositionCtrl", ['$scope', '$controller', '$timeout', '$parse', 'commonLssService', '$route', '$templateCache', function ($scope, $controller, $timeout, $parse, commonLssService, $route, $templateCache) {
    updateTokens();

    commonLssService.setTitle("Disposition");

    $scope.Labels = commonLssService.getCurrentLabels();
    var profileData = localStorageService.get("userProfileData");
    var EnvId = profileData.EnvId;
    var MatterId = localStorageService.get("MatterId");
    $scope.matterclosed = $scope.Matclosed;
    var _returnStatus = "";
    //To set maximum selectable date.
    var today = new Date();
    $scope.DisablecloseButton = false;
    $scope.MaxDate = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59);
    if ($scope.matterclosed == 7) {
        $scope.DisablecloseButton = true;
    }
    //Set current date as the default date. getMonth() returns 0 to 11.
    $scope.DispositionDate = (today.getMonth() + 1) + '/' + today.getDate() + '/' + today.getFullYear();
    //$("#dtDispositionDate").keypress(function(event) {event.preventDefault();});
    var separater = ";";
    $("#txtAmount").kendoNumericTextBox({
        format: "n",
        decimals: 2,
        step: 1
    });

    $("#LastRsrv").kendoNumericTextBox({
        format: "n",
        decimals: 2,
        step: 1
    });

    //load Claimant dropdown
    $scope.ClaimantList = {
        // type: "json",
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
                        if (result !== null) {
                            options.success(result);
                        }
                        else {
                            $("#cmbCaseType").kendoComboBox({ enable: false });
                            $("#cmbMethod").kendoComboBox({ enable: false });
                            bootbox.dialog({
                                closeButton: false,
                                message: $scope.Labels.CliamantNotExists + MatterId,
                                title: $scope.Labels.AnErrorOccured,
                                buttons: {
                                    Ok: {
                                        label: "OK",
                                        callback: function () {
                                            var Amount = $("#txtAmount").data("kendoNumericTextBox");
                                            Amount.enable(false);
                                            var LastRsrv = $("#LastRsrv").data("kendoNumericTextBox");
                                            LastRsrv.enable(false);
                                            $("#dtDispositionDate").attr("disabled", true);
                                            $('#btnCloseClaimant').attr("disabled", true);
                                            $('#btnSave').attr("disabled", true);
                                        }
                                    }
                                }
                            });
                            options.error(result);
                        }
                    },
                    error: function (result) {
                        options.error(result);
                    }
                });
            }
        }
    };

    $("#cmbClaimant").kendoDropDownList({
        dataTextField: "ClaimantName",
        dataValueField: "ClaimantID",
        dataSource: $scope.ClaimantList,
        dataBound: ClaimantComboOnChange,
        change: ClaimantComboOnChange,
    });

    //load case types dropdown
    function ClaimantComboOnChange() {
        LoadCaseTypes();
        LoadMethodTypes();
    }

    function LoadCaseTypes() {
        $('#cmbClaimant').data("kendoDropDownList").focus();
        var ClaimantId = $('#cmbClaimant').data("kendoDropDownList").value();
        if (ClaimantId !== -1) {
            //fill case types dropdown
            var caseTypedataSource = new kendo.data.DataSource({
                // type: "json",
                transport: {
                    read: {
                        url: GetCaseTypesListAPI,
                        data: {
                            envId: EnvId,
                            claimantId: ClaimantId,
                            matterId: MatterId
                        }
                    }
                }
            });

            $("#cmbCaseType").kendoComboBox({ dataSource: caseTypedataSource, dataTextField: "Description", dataValueField: "Id" });
            var cmbCasetype = $('#cmbCaseType').data("kendoComboBox");
            if ((cmbCasetype !== undefined) && (cmbCasetype !== null)) {
                cmbCasetype.refresh();
                cmbCasetype.input.attr("placeholder", "No Selection");
                cmbCasetype.value("");
            }

        }
    }

    function LoadMethodTypes() {
        //fill method types dropdown
        var ClaimantId = $('#cmbClaimant').data("kendoDropDownList").value();
        if (ClaimantId !== -1) {
            var methodDataSource = new kendo.data.DataSource({
                // type: "json",
                transport: {
                    read: {
                        url: GetDispositionTypesAPI,
                        data: {
                            envId: EnvId,
                            claimantId: ClaimantId
                        }
                    }
                },
                requestEnd: function (e) {
                    if (typeof e.response !== "undefined")
                        e.response.unshift({ Id: '', Description: '' });
                }
            });
            $("#cmbMethod").kendoComboBox({ dataSource: methodDataSource, dataTextField: "Description", dataValueField: "Id" });

            var cmbMethod = $('#cmbMethod').data("kendoComboBox");
            if ((cmbMethod !== undefined) && (cmbMethod !== null)) {
                cmbMethod.refresh();
                cmbMethod.input.attr("placeholder", "No Selection");
                cmbMethod.value("");
            }
            //set case type(from claimant)
            var SelectedClaimant = null;
            $.ajax({
                url: GetSelectedCaseTypeIdAPI,
                data: {
                    envId: EnvId,
                    claimantId: ClaimantId,
                    matterId: MatterId
                },
                dataType: "json",
                async: false,
                cache: false,
                success: function (result) {
                    if (result !== '') {
                        SelectedClaimant = result;
                    }
                },
                error: function (result) {
                    options.error(result);
                }
            });

            if (SelectedClaimant !== null) {
                var cmbCasetype = $('#cmbCaseType').data("kendoComboBox");
                cmbCasetype.value(SelectedClaimant.CaseTypeId);

                $("#cmbMethod").data("kendoComboBox").value(SelectedClaimant.DispositionMethod);
                var Amount = $("#txtAmount").data("kendoNumericTextBox");
                Amount.value(SelectedClaimant.Amount);

                var LastRsrv = $("#LastRsrv").data("kendoNumericTextBox");
                LastRsrv.value(SelectedClaimant.LastRsrvAmount);

                //LSS-7219 Starts
                if (SelectedClaimant.DispositionDate !== null) {
                    $('#dtDispositionDate').val(SelectedClaimant.DispositionDate);
                }
                else {
                    $('#dtDispositionDate').val($scope.DispositionDate);
                }
                //LSS - 7219 Ends

                if (SelectedClaimant.Status === 'C') {
                    $('#btnCloseClaimant').attr('title', 'Reopen Claimant');
                }
                else if (SelectedClaimant.Status === 'O') {
                    $('#btnCloseClaimant').attr('title', 'Close Claimant');
                }
            }
        }
    }

    //To display the Claimant status
    function ClaimantCloseStatus() {
        $.ajax({
            url: GetMatterClaimantCloseStatusAPI,
            data: {
                envId: EnvId,
                matterId: MatterId
            },
            dataType: "json",
            //async: false,
            cache: false,
            success: function (result) {
                if (result !== '') {
                    var claimantStatus = result.split(separater);
                    $scope.TotalStatus = claimantStatus[0];
                    $scope.OpenStatus = claimantStatus[1];
                    $scope.CloseStatus = claimantStatus[2];

                    if (parseInt($scope.TotalStatus) != 0 && (parseInt($scope.TotalStatus) === parseInt($scope.CloseStatus))) {
                        $scope.ShowCloseMatter = true;
                    }
                    else {
                        $scope.ShowCloseMatter = false;
                    }
                    $scope.$apply();
                }
            },
            error: function (result) {
                options.error(result);
            }
        });
    }

    ClaimantCloseStatus();

    $scope.SaveClaimant = function () {
        var validator = $("#dispositionWindow").kendoValidator().data("kendoValidator");
        if (validator.validate()) {
            localStorageService.add('saveflag', 'Y');
            var selDispositionDate = new Date($("#dtDispositionDate").val());
            if (kendo.parseDate($("#dtDispositionDate").val()) === null || $scope.MaxDate < selDispositionDate) {
                bootbox.dialog({
                    message: "Invalid Disposition date. Please select less than or equal to Today's date.",
                    title: "Legal Solutions Suite",
                    buttons: {
                        Ok: {
                            label: "OK"
                        }
                    }
                });
            }
            else {
                bootbox.dialog({
                    message: $scope.Labels.MsgSaveClaimant,
                    title: "Legal Solutions Suite",
                    buttons: {
                        Yes: {
                            label: "Yes",
                            callback: function () {
                                var _claimantId = $('#cmbClaimant').data("kendoDropDownList").value();
                                var _caseTypeId = $('#cmbCaseType').data("kendoComboBox").value();
                                var _depoDate = $('#dtDispositionDate').data("kendoDatePicker").value();
                                var selDepoDate = ((_depoDate.getMonth() + 1) + "/" + _depoDate.getDate() + "/" + _depoDate.getFullYear());
                                var _method = $('#cmbMethod').data("kendoComboBox").value();
                                var _amount = ($('#txtAmount').data("kendoNumericTextBox").value() !== null) ? $('#txtAmount').data("kendoNumericTextBox").value() : '0.00';
                                var _lastReserve = ($('#LastRsrv').data("kendoNumericTextBox").value() !== null) ? $('#LastRsrv').data("kendoNumericTextBox").value() : '0.00';
                                $.ajax({
                                    url: DispositionSaveClaimantAPI,
                                    data: {
                                        envId: profileData.EnvId,
                                        matterId: MatterId,
                                        empId: profileData.EmployeeId,
                                        claimantId: _claimantId,
                                        caseTypeId: _caseTypeId,
                                        depoDate: selDepoDate,
                                        method: _method,
                                        amount: _amount,
                                        lastReserve: _lastReserve
                                    },
                                    dataType: "json",
                                    async: false,
                                    cache: false,
                                    success: function (result) {
                                        ClaimantCloseStatus();
                                        //bootbox.dialog({
                                        //    closeButton: false,
                                        //    message: $scope.Labels.SavedSuccessMsg,
                                        //    title: $scope.Labels.Title,
                                        //    buttons: {
                                        //        Ok: {
                                        //            label: "OK",
                                        //            callback: function () {
                                        //              $(".vwpanel").find(".vwpanel-close").trigger("click");
                                        //            }
                                        //        }
                                        //    }
                                        //});
                                        showLssNotification('', $scope.Labels.SavedSuccessMsg, 'success');
                                        $(".vwpanel").find(".vwpanel-close").trigger("click");

                                    },
                                    error: function (result) {
                                        //Show a status message that operation has been failed !
                                    }
                                });
                            }
                        },
                        No: {
                            label: "No"
                        }
                    }
                });
            }
        }
    };

    $scope.CloseReopenClaimant = function () {
        var validator = $("#dispositionControls").kendoValidator().data("kendoValidator");
        if (validator.validate()) {
            localStorageService.add('saveflag', 'Y');
            if ($('#btnCloseClaimant').attr('title') === 'Close Claimant') {
                $scope.CloseClaimant();
                if (_returnStatus === "SUCCESS" || _returnStatus === "SUCCESS~") {
                    $('#btnCloseClaimant').attr('title', 'Reopen Claimant');
                }
            }
            else {
                $scope.ReopenClaimant();
                if (_returnStatus === "SUCCESS") {
                    $('#btnCloseClaimant').attr('title', 'Close Claimant');
                }
            }
            ClaimantCloseStatus();
        }
    }

    $scope.CloseClaimant = function () {
        _returnStatus = "";
        $.ajax({
            url: CloseClaimantAPI,
            data: {
                envId: profileData.EnvId,
                matterId: MatterId,
                empId: profileData.EmployeeId,
                claimantId: $('#cmbClaimant').val(),
                caseTypeId: $('#cmbCaseType').val(),
                depoDate: $('#dtDispositionDate').val(),
                method: $('#cmbMethod').val(),
                amount: ($('#txtAmount').val() === "" || $('#txtAmount').val() === null) ? 0 : $('#txtAmount').val(),
                lastReserve: ($('#LastRsrv').val() === "" || $('#LastRsrv').val() === null) ? 0 : $('#LastRsrv').val()
            },
            dataType: "json",
            async: false,
            cache: false,
            success: function (result) {
                if (result.split("~")[1] !== "") {
                    // bootbox.dialog({ message: result.split("~")[1], title: "Info" })
                    showLssNotification('Info', result.split("~")[1], 'error');
                }

                if (result.split("~")[0] === 'SUCCESS') {
                    _returnStatus = result;
                }
            },
            error: function (result) {
                options.error(result);
            }
        });
    }

    $scope.ReopenClaimant = function () {
        _returnStatus = "";
        $.ajax({
            url: ReopenClaimantAPI,
            data: {
                envId: profileData.EnvId,
                matterId: MatterId,
                claimantId: $('#cmbClaimant').val()
            },
            dataType: "json",
            async: false,
            cache: false,
            success: function (result) {
                if (result === 'SUCCESS') {
                    _returnStatus = result;
                }
            },
            error: function (result) {
                options.error(result);
            }
        });
    };

    $scope.CloseMatter = function () {
        $scope.varBudgettingStatusToClose = GetBudgettingPlanStatus();
        if (!$scope.varBudgettingStatusToClose && $scope.ParentCompanyName.trim().toUpperCase() === "SWYFFT") {
            showLssNotification('Info', $scope.Labels.MsgNotToMatterClose, 'error');
        }
        else {
            $.ajax({
                url: CloseMatterValidateAPI,
                data: {
                    envId: profileData.EnvId,
                    matterId: MatterId,
                    empId: profileData.EmployeeId
                },
                dataType: "json",
                async: false,
                cache: false,
                success: function (result) {
                    if (result === 'SUCCESS') { //Close Matter
                        $scope.sendEmailForAttorneyRating();
                        bootbox.dialog({
                            closeButton: false,
                            message: "The matter has been closed.",
                            title: $scope.Labels.Title,
                            buttons: {
                                Ok: {
                                    label: "OK",
                                    callback: function () {
                                        $(".vwpanel").removeClass("slideInLeft").addClass("slideOutLeft");
                                        var currentPageTemplate = $route.current.templateUrl;
                                        $templateCache.remove(currentPageTemplate);
                                        $route.reload();
                                    }
                                }
                            }
                        });
                    }
                    else if (result === 'ATTORNEY_RATING_REQD') { //Load Attorney Rating page
                        localStorageService.add("AttorneyRatingRqdForDispo", "Y");
                        $(".vwpanel").find(".vwpanel-close").trigger("click");
                    }
                },
                error: function (result) {
                    options.error(result);
                }
            });
        }
    }


    function GetBudgettingPlanStatus() {
        var sBudgetStatusForMatterClosed = false;
        if (localStorageService.get("MatterType") === 'ManagedMatter') {
            if ($scope.Budgeting) {
                $.ajax({
                    url: getbudgetinvoicetotalAPI,
                    data: {
                        iEnvId: profileData.EnvId,
                        iMatterId: MatterId
                    },
                    dataType: "json",
                    async: false,
                    success: function (result) {
                        switch (result.SubmissionStatus) {
                            case "Being Prepared":
                                if (result.BudReviewStatus === "P") {
                                    sBudgetStatusForMatterClosed = false;
                                } else if (result.BudReviewStatus === "C") {
                                    sBudgetStatusForMatterClosed = true;
                                }
                                break;
                            case "Under Review":
                                sBudgetStatusForMatterClosed = false;
                                break;
                            case "Reviewed":
                                if (result.BudReviewStatus === "C" || result.BudReviewStatus === "A")
                                    sBudgetStatusForMatterClosed = true;
                                else
                                    sBudgetStatusForMatterClosed = false;
                                break;
                        }
                    }
                });
            }
            else
                sBudgetStatusForMatterClosed = true;
        }
        else
            sBudgetStatusForMatterClosed = true;

        return sBudgetStatusForMatterClosed;
    }

    $scope.CancelClick = function () {
        $(".vwpanel").removeClass("slideInLeft").addClass("slideOutLeft");

    }



}]);

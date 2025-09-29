lssMvcApp.controllerProvider.register("ClaimDeptCtrl", ['$scope', 'commonLssService', function ($scope, commonLssService) {
    updateTokens();

    commonLssService.setTitle("Claim Department");
    //commonLssService.updateFieldSettingsWithMatterInfo(e.response.MatterData.MatterId, e.response.MatterData.MatterStatusID);
    //$scope.Labels = GetScreenLocalizationLabels("ClaimsDepartment");
    $scope.Labels = commonLssService.getCurrentLabels();
    var profileData = localStorageService.get("userProfileData");
    var MatterId = localStorageService.get("MatterId");
    var DocTypeCd = "CE";
    var sDocId;
    var VerNum;
    var CurrencyCd;
    var SubStatusCd;
    var RevStatusCd;
    var SubStatusCd_R = "Reviewed";
    var SubStatusCd_R_CD = "RV";
    var gcAgreeCd = "A";
    $scope.ClaimantDataSource = null;

    $scope.parentCompanySocietyitemHiden = false;
    $scope.parentCompanyhiden = false;
    $scope.BI = 0.00;
    $scope.PD = 0.00;
    $scope.Med = 0.00;
    $scope.Other = 0.00;
    $scope.iClaimantId = 0;
    
    pageLoad();

    function pageLoad() {
        
        isParentCompanySociety();
        getCurrency();
        LoadStatusandInsertDocument();
        //budgetData();
    }

    function isParentCompanySociety()
    {
        $.ajax({
            url: isParentCompanySocietyAPI,
            data: {
                iEnvId: profileData.EnvId
            },
            dataType: "json",
            async: true,
            success: function (result) {
                if (result === true) {
                    $scope.parentCompanySocietyitemHiden = false;
                    $scope.parentCompanyhiden = true;
                }
                else {
                    $scope.parentCompanySocietyitemHiden = true;
                    $scope.parentCompanyhiden = false;
                }
            }
        });
    }

    function getCurrency()
    {
        $.ajax({
            url: getLaLocaleAPI,
            data: {
                iEnvId: profileData.EnvId
            },
            dataType: "json",
            async: true,
            success: function (result) {
                CurrencyCd = "\\" + result[0].La_lCurrency + " #";
                budgetData(CurrencyCd);
            }
        });
    }

    function budgetData(currCd)
    {
        $.ajax({
            url: getBudgetDataAPI,
            data: {
                iEnvId: profileData.EnvId,
                iMatterId: MatterId
            },
            dataType: "json",
            async: true,
            success: function (BudgetData) {
                
                $scope.LFeesVal = kendo.toString(kendo.toString(BudgetData.LFees, 'c'), currCd);
                $scope.LExpenseVal = kendo.toString(kendo.toString(BudgetData.LExpenses, 'c'), currCd);
                $scope.LTotalVal = kendo.toString(kendo.toString(BudgetData.LTotal, 'c'), currCd);
                $scope.BFeesVal = kendo.toString(kendo.toString(BudgetData.BFees, 'c'), currCd);
                $scope.BExpenseVal = kendo.toString(kendo.toString(BudgetData.BExpenses, 'c'), currCd);
                $scope.BTotalVal = kendo.toString(kendo.toString(BudgetData.BTotal, 'c'), currCd);
                $scope.UAFeesVal = kendo.toString(kendo.toString(BudgetData.UAFees, 'c'), currCd);
                $scope.UAExpenseVal = kendo.toString(kendo.toString(BudgetData.UAExpenses, 'c'), currCd);
                $scope.UATotalVal = kendo.toString(kendo.toString(BudgetData.UATotal, 'c'), currCd);
            }
        });
    }

    function LoadStatusandInsertDocument()
    {
        $.ajax({
            url: InsertDocumentHistoryAPI,
            data: {
                iEnvID: profileData.EnvId,
                iMatterId: MatterId,
                sDocTypeCd: DocTypeCd,
                iEmployeeID: profileData.EmployeeId
            },
            dataType: "json",
            async:true,
            success: function (result) {
                LoadStatus(result);
            },
            error: function (result) {
            }
        });

    }

    function LoadStatus(result) {
        
        sDocId = result[0].DocID;
        VerNum = result[0].VersionNbr;
        SubStatusCd = result[0].SubmissionStatusCd;
        RevStatusCd = result[0].ReviewStatusCd;
        if (SubStatusCd === "UC")
            $scope.SubmissionStatusVal = $scope.Labels.lblBeingPrep;
        else
            $scope.SubmissionStatusVal = $scope.Labels.lblCompleted;

        $("#ClaimantComboBox").data("kendoComboBox").setDataSource($scope.ClaimantDataSource);
        $("#ClaimantComboBox").data("kendoComboBox").bind("dataBound", $scope.ClaimantDataBound);

        $("#DispositionComboBox").data("kendoComboBox").setDataSource($scope.DispositionDataSource);
        $("#DispositionComboBox").data("kendoComboBox").bind("dataBound", $scope.DispositionDataBound);
        
        
    }

    //Disposition Codes Datasources used for comboBoxes
    $scope.DispositionDataSource = {
        type: "json",
        transport: {
            read: function (options) {
                $.ajax({
                    url: getDispositionCodesAPI,
                    data: {
                        iEnvId: profileData.EnvId,
                        strType: 'R'
                    },
                    dataType: "json",
                    async: true,
                    success: function (result) {
                        options.success(result);
                    },
                    error: function (result) {
                        options.error(result);
                    }
                });
            }
        }
    };

    //Disposition Codes Databound for comboBoxes
    $scope.DispositionDataBound = function (e) {
        var dispositionCtrl = $("#DispositionComboBox").data("kendoComboBox");
        
    }

    //Recommended Dispositions Datasources used for comboBoxes
    $scope.ClaimantDataSource = {
        type: "json",
        transport: {
            read: function (options) {
                $.ajax({
                    url: getRecommendedDispositionsAPI,
                    data: {
                        iEnvId: profileData.EnvId,
                        iDocId: sDocId,
                        iEmployeeID: profileData.EmployeeId
                    },
                    dataType: "json",
                    success: function (result) {
                        options.success(result);
                    },
                    error: function (result) {
                        options.error(result);
                    }
                });
            }
        }
    };

    //Recommended Dispositions Databound for comboBoxes
    $scope.ClaimantDataBound = function (e) {
        var claimantCtrl = $("#ClaimantComboBox").data("kendoComboBox");
        claimantCtrl.select(0);
        $('#ClaimantComboBox').bind('change', $scope.ClaimantComboBoxOnChange);
        $scope.ClaimantComboBoxOnChange();
    }

    $scope.ClaimantComboBoxOnChange = function (e)
    {
        kendo.ui.progress($("#panelClaimantInformation"), true);
        var ClaimId = $('#ClaimantComboBox').data("kendoComboBox").value();
        var ClaimantId;
        $.ajax({
            url: getRecommendedDispositionsAPI,
            data: {
                iEnvId: profileData.EnvId,
                iDocId: sDocId,
                iEmployeeID: profileData.EmployeeId
            },
            dataType: "json",
            async: true,
            success: function (ClaimantDispData) {
                for (var i = 0; i < ClaimantDispData.length; i++) {
                    if (ClaimId == ClaimantDispData[i].RecDispId) {
                        var dispositionCtrl = $("#DispositionComboBox").data("kendoComboBox");
                        var disVal = ClaimantDispData[i].DispositionTypeCd;
                        var MinValue1 = ClaimantDispData[i].DispositionMinAmt;
                        var MaxValue1 = ClaimantDispData[i].DispositionMaxAmt;
                        dispositionCtrl.value(disVal);
                        $scope.MinVal = MinValue1;
                        $scope.MaxVal = MaxValue1;
                        $("#txtMin").kendoNumericTextBox({
                            value: MinValue1, //Ranjan LSS-4053
                            format: CurrencyCd + "#.##",
                            decimals: 2,
                            format: "{0:n0}"
                        });
                        $("#txtMax").kendoNumericTextBox({
                            value: MaxValue1,  //Ranjan LSS-4053
                            format: CurrencyCd + "#.##",
                            decimals: 2,
                            format: "{0:n0}"
                        });

                        ClaimantId = ClaimantDispData[i].ClaimantId;
                        $scope.iClaimantId = ClaimantId;

                        $.ajax({
                            url: getClaimantReservesAPI,
                            data: {
                                iEnvID: profileData.EnvId,
                                iMatterId: MatterId,
                                iClaimantId: ClaimantId,
                            },
                            dataType: "json",
                            async: true,
                            success: function (ClaimantData) {
                                $scope.ClaimExpenses = kendo.toString(kendo.toString(ClaimantData[0].RevExpenses, 'c'), CurrencyCd);
                                $scope.IndemnityVal = kendo.toString(kendo.toString(ClaimantData[0].RevIndemnity, 'c'), CurrencyCd);
                                $scope.BI = kendo.toString(ClaimantData[0].BI, CurrencyCd);
                                $scope.PD = kendo.toString(ClaimantData[0].PD, CurrencyCd)
                                $scope.Med = kendo.toString(ClaimantData[0].Med, CurrencyCd)
                                $scope.Other = kendo.toString(ClaimantData[0].Other, CurrencyCd)
                                if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                                    $scope.$apply();
                                }
                            }
                        });
                    }
                }
                kendo.ui.progress($("#panelClaimantInformation"), false);
            }
        });
    };

    $scope.CreateNewVersion = function () {
        bootbox.dialog({
            message: "Are you sure you want to create a new version of the Evaluation?",
            title: "Legal Solutions Suite",
            buttons: {
                Yes: {
                    label: "Yes",
                    callback: function () {
                        $.ajax({
                            url: createDocumentVersionAPI,
                            data: {
                                iEnvID: profileData.EnvId,
                                iDocID: sDocId,
                                iPrevVerNum: VerNum,
                                iEmployeeID: profileData.EmployeeId
                            },
                            dataType: "json",
                            success: function (result) {

                                pageLoad();
                                //var claimantCtrl = $("#ClaimantComboBox").data("kendoComboBox");
                                //claimantCtrl.dataSource.read();
                                //var dispostionCtrl = $("#DispositionComboBox").data("kendoComboBox");
                                //dispostionCtrl.dataSource.read();
                                //dispositionCtrl.select(0);
                            },
                            error: function (result) {
                            }
                        });
                    }
                },
                No: {
                    label: "No"
                }
            }
        });
    };

    $scope.SaveDispositionsData = function () {
        var claimDispId = $('#ClaimantComboBox').data("kendoComboBox").value();
        var DisTypeCd = $('#DispositionComboBox').data("kendoComboBox").value();
        var DisMinAmt = $('#txtMin').val();
        var DisMaxAmt = $('#txtMax').val();
        //Ranjan LSS-4053
        var dBI = 0, dPD = 0, dMED = 0, dOTHER = 0;
        if(typeof($('#txtBI').val() !='undefined') && $('#txtBI').val()!="") {
            dBI =$('#txtBI').val();
        }
        if(typeof($('#txtPD').val() !='undefined') && $('#txtPD').val()!="") {
            dPD = $('#txtPD').val();
        }
        if (typeof ($('#txtMED').val() != 'undefined') && $('#txtMED').val() != "") {
            dMED = $('#txtMED').val();
        }
        if (typeof ($('#txtOTHER').val() != 'undefined') && $('#txtOTHER').val() != "") {
            dOTHER = $('#txtOTHER').val();
        }      
        $.ajax({
            url: updateRecommendedDispAPI,
            data: {
                iEnvId: profileData.EnvId,
                iEmployeeID: profileData.EmployeeId,
                iDocId: sDocId,
                iClaimDispId: claimDispId,
                iDisTypeCd: DisTypeCd,
                dDisMinAmt: DisMinAmt,
                dDisMaxAmt: DisMaxAmt
            },
            dataType: "json",
            async: true,
            success: function () {

                $.ajax({
                    url: insertUpdateClaimDollarsAPI,
                    data: {
                        iEnvID: profileData.EnvId,
                        iEmployeeID: profileData.EmployeeId,
                        iClaimantID: $scope.iClaimantId,
                        iMatterId: MatterId,
                        dBI: dBI,
                        dPD: dPD,
                        dMed: dMED,
                        dOther: dOTHER
                    },
                    dataType: "json",
                    async: true,
                    success: function () {
                        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                            $scope.$apply();
                        }
                    }
                });
            }
        });
    };

    $scope.SaveDispositions = function () {
        bootbox.dialog({
            message: "Are you sure you want to submit the Evaluation?",
            title: "Legal Solutions Suite",
            buttons: {
                Yes: {
                    label: "Yes",
                    callback: function () {
                        if(Validation())
                        {
                            $scope.SaveDispositionsData();
                            $scope.UpdateDocumentStatus();
                            LoadStatusandInsertDocument();
                            showLssNotification('', "The document was successfully submitted", 'success');
                            //bootbox.dialog({ message: "The document was successfully submitted", title: "Info" });
                        
                        }
                    }
                },
                No: {
                    label: "No"
                }
            }
        });
    };

    function Validation()
    {
        var DisMinAmt = Number( $('#txtMin').val());
        var DisMaxAmt = Number($('#txtMax').val());
        
        if (DisMinAmt > DisMaxAmt) {
           // bootbox.dialog({ message: "Minimum value can not be greater than maximum value", title: "Info" });
            showLssNotification('Info', "Minimum value can not be greater than maximum value", 'error');
            return false;
        }

        if (DisMinAmt > 1000000000000 || DisMaxAmt > 1000000000000) {
           // bootbox.dialog({ message: "Please enter a valid dollar amount between 0 and 1,000,000,000,000 for the recommended disposition amounts", title: "Info" });
            showLssNotification('Info', "Please enter a valid dollar amount between 0 and 1,000,000,000,000 for the recommended disposition amounts", 'error');
            return false;
        }

        var claimDispId = $('#ClaimantComboBox').data("kendoComboBox").value();
        if (claimDispId == "" || claimDispId == 'undefined') {
           // bootbox.dialog({ message: "No claimant exists for this matter", title: "Info" });
            showLssNotification('Info', "No claimant exists for this matter", 'error');
            return false;
        }

        return true;
    };

    

    $scope.UpdateDocumentStatus = function () {
        $.ajax({
            url: updateDocumentStatusAPI,
            aysnc:false,
            data: {
                iEnvId: profileData.EnvId,
                iDocId: sDocId,
                sSubmissionStatCd: SubStatusCd_R_CD,
                sReviewStatCd: gcAgreeCd,
                iEmployeeID: profileData.EmployeeId,
            },
            dataType: "json",
            success: function () {
                if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                    $scope.$apply();
                }

            }
        });
    };

    $scope.CloseMethod = function () {
        bootbox.dialog({
            message: $scope.Labels.MsgCloseDoc,
            title: "Legal Solutions Suite",
            buttons: {
                Yes: {
                    label: "Yes",
                    callback: function () {
                        if (Validation())
                        {
                            $scope.SaveDispositionsData();
                            $scope.UpdateDocumentStatus();
                            LoadStatusandInsertDocument();
                            $scope.CloseClaimDeptWindow();
                        }
                    }
                },
                No: {
                    label: "No"
                }
            }
        });
    };

    $scope.CloseClaimDeptWindow = function () {
        $(".vwpanel").find(".vwpanel-close").trigger("click");
    }

    $scope.NotesWindow;
    $scope.addNotesBtn = function () {
            localStorageService.add("NotesType", "STF");
            var _url = returnAppUrl(true) + "/Views/Matter/Matter/Notes.html?POPUP=true";
            var params = { "popupIndicator": "POPUP" };
            commonLssService.setPopupParameters(params);
            commonLssService.showInModalWindow($("#addNotesDialog"), $scope.addNotesDialog, $scope.Labels.lblCommonAdd, _url, $(window).width() - 500 + "px", $(window).height() - 120 + "px", null, null);
            $("#addNotesDialog").data("kendoWindow").bind("close", function (e) {
                //if ($("#addNotesDialog") !== undefined && $("#addNotesDialog").data("kendoWindow")) {
                //    var dialogInvoiceSort = $("#addNotesDialog").data("kendoWindow");
                //    dialogInvoiceSort.destroy();
                //    $("<div id='addNotesDialog'></div>").insertAfter("#claimDepReportDiv");
                //}
            });
    }

}]);
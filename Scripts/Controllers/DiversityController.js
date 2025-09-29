/// <reference path="D:\UX16.3\CSC.LSS.MVC\CSC.LSS.WebUI\Views/Home/Error.html" />


lssMvcApp.controllerProvider.register('DiversityCtrl', ['$scope', 'commonLssService', '$filter', function ($scope, commonLssService,$filter) {
    updateTokens();
    
    $scope.IsLawFirmEditDisabled = false;
    

    //$scope.Labels = commonLssService.getCurrentLabels();
    //$scope.LabelsTK = commonLssService.getCurrentLabels();
    //$scope.RequiredFields = GetScreenRequiredFieldsLabels("AdminLawfirm");
    $scope.OfficeTollLbl = true;
    $scope.OfficevendorId = false;
    $scope.Labels = commonLssService.getCurrentLabels();;
    $scope.LabelsTK = commonLssService.getCurrentLabels();;
    $scope.RequiredFields = GetScreenRequiredFieldsLabels("AdminLawfirm");
    $scope.currentCompanyTypeCode = localStorageService.get("userProfileData").CompanyTypeCode;
    $scope.currentUserGroupCode = localStorageService.get("userProfileData").UserGroupCode;
    $scope.screenConfig = localStorageService.get("screenConfigInfo").ScreenInfo[LawfirmMaintenanceConfig];
    $scope.showOffice = $scope.screenConfig.ConfigDetails[0].Visible;
    $scope.showEmployee = $scope.screenConfig.ConfigDetails[1].Visible;
    $scope.showRate = $scope.screenConfig.ConfigDetails[2].Visible;
    $scope.showLawfirm = ($scope.currentCompanyTypeCode === 'D'); //$scope.screenConfig.ConfigDetails[3].Visible;
    $scope.disableLawfirm = ($scope.currentCompanyTypeCode === 'L');
    if ($scope.disableLawfirm) {
        $scope.disableclass = "k-state-disabled";
    }
    $scope.disableEmployeeStatus = false;
    $scope.disableAddRateButton = false;
    $scope.showGrid = true;
    $scope.showMessage = true;
    $scope.showNewLawFirm = false;
    $scope.showNewOffice = false;
    $scope.showNewEmployee = false;
    $scope.showNewRate = false;
    $scope.isNewSearch = false;
    $scope.isOfficeDetailInformation = true;
    $scope.expandedRow = null;
    $scope.preventSearchFromShowing = false;
    var panelBar = $("#panelbar").kendoPanelBar().data("kendoPanelBar");
    $scope.currentLawfirm = null;
    $scope.selectLawfirm = null;
    $scope.currentLawfirmID = 0;
    $scope.ShowLFOfficeDetails = false;
    $scope.ShowCorpTollFree = false;
    $scope.isCorpEmpOKPresssed = false;
    $scope.IsNewEmpCorp = false;

    //var flagCorp = false;
    //var objMMAccessData = { mmind: '', readonly: '', subpoenas: '', employment: '', regulatory: '', litigation: '', allBusinessUnitInd: '0', allSpecificBusinessUnitInd: '0', AddCheckedSpecificUnit: '' };

    /*Start: Corp variables section*/

    $scope.corpLangProf = [];
    $scope.corpPracArea = [];
    $scope.showPassword = false;
    $scope.FailedLoginCount = 0;
    $scope.IsPreferred = false;
    $scope.isBillable = 'N';
    $scope.IsCurrencyEligible = false;
   // $scope.CustomerName = corpCustomerName;
    $scope.isCorpEmpYesPresssed = false;
    $scope.isCorpEmpYesPresssedForUser = false;

    
    $scope.LoggedInUserType = 'B';
    $scope.isBaseReq = $scope.LoggedInUserType == 'D' ? false : true;
    $scope.isCorpReq = $scope.LoggedInUserType == 'D' ? false : true;
    $scope.isCommonReq = $scope.LoggedInUserType == 'D' ? false : true;
    $scope.IsdualOptionSelected = false;

    $scope.HideLawfirm = true;
    $scope.HideUser = true;

    $scope.DisplayDiversity = false;
    $scope.ParentCompanyName = '';
    $.ajax({
        url: getParentCompanyOptions,
        data: {
            envId: localStorageService.get("userProfileData").EnvId,
        },
        dataType: "json",
        async: false,
        success: function (result) {
            $scope.ParentCompanyName = result[0].PARENT_COMPANY_NAME;
        },
        error: function (result) {
        }
    });


    $.ajax({
        url: getsystemparentcoAPI,
        async: false,
        data: {
            envId: localStorageService.get("userProfileData").EnvId
        },
        dataType: "json",
        success: function (data) {
            $scope.DisplayDiversity = data[0].DISPLAYDIVERSITYFIELDIND == "Y" ? true : false;
        }
    });
    

   

    $scope.sourceCountry = new kendo.data.DataSource({
        data: localStorageService.get("commondata").Country,
        sort: {
            field: "Country", dir: "asc"
        }
    });
  

    $scope.sourceCulture = new kendo.data.DataSource({
        data: localStorageService.get("commondata").Culture
    });

    $scope.sourcePayType = new kendo.data.DataSource({
        data: localStorageService.get("commondata").PayType
    });

    $scope.sourceLawfirmType = new kendo.data.DataSource({
        data: localStorageService.get("commondata").LawfirmType
    });

    $scope.sourceMHRating = new kendo.data.DataSource({
        data: localStorageService.get("commondata").MHRating
    });

    $scope.sourceEmpCulture = new kendo.data.DataSource({
        data: localStorageService.get("commondata").Culture
    });

   var objMMAccessData = {
        mmind: '', readonly: '', subpoenas: '', employment: '', regulatory: '', litigation: '', allBusinessUnitInd: '0', allSpecificBusinessUnitInd: '0', AddCheckedSpecificUnit: ''
   };

   var companyTypeCode = $scope.showGrid
        ? "L"
        : "L";

   $scope.sourceUserGroup = {
       transport: {
           read: {
               url: usergrpAPI,
               data: {
                   EnvId: localStorageService.get("userProfileData").EnvId,
                   CompanyCode: companyTypeCode
               }
               ,async:false
           }
       },
       schema: {
           model: {
               id: "UserGroupID",
               fields: {
                   UserGroupID: {
                       type: "string"
                   },
                   UserGroup: {
                       type: "string"
                   },
                   UserGroupCombo: {
                       type: "string"
                   }
               }
           },
           parse: function (response) {
               var values = response,
                   n = values.length,
                   i = 0,
                   value;
               for (; i < n; i++) {
                   value = values[i];
                   value.UserGroupCombo = kendo.format("{0} - {1}",
                   value.UserGroupID,
                       value.UserGroup);
               }

               return response;
           }
       }
   };

    
    $scope.CompanyData = {};
    $scope.EmployeeData = {};

    $scope.sourceEmpOffice = new kendo.data.DataSource({
        transport: {
            read: {
                url: lawfirmOfficeAPI,
                data: {
                    EnvID: localStorageService.get("userProfileData").EnvId,
                    DivID:  localStorageService.get("userProfileData").CompanyId,
                    EmpCode: localStorageService.get("userProfileData").EmployeeId
                }
                 , async: false
            }
        }
    });

    $scope.OnPageLoad = function ()
    {

        $scope.firmdiversityupdated = localStorageService.get("firmdiversityupdated");
        $scope.userdiversityupdated = localStorageService.get("userdiversityupdated");
        if($scope.firmdiversityupdated == "0")
        {
            $scope.HideLawfirm = false;
            $scope.HideUser = true;
            $scope.LoadLawFirmDetails();
        }
        else if ($scope.userdiversityupdated == "0" && $scope.ParentCompanyName.toUpperCase().indexOf("INTACT") < 0)
        {

            $scope.HideLawfirm = true;
            $scope.HideUser = false;
            $scope.LoadLawFirmEmployeeDetails();
        }
        else
            PopClose();


        

    }
    
    // Bind Lawfirm Certification
    var checkInputs = function (elements) {
        elements.each(function () {
            var element = $(this);
            var input = element.children("input");

            input.prop("checked", element.hasClass("k-state-selected"));
        });
    };

    
    var sourceFirmCertification = new kendo.data.DataSource({
        transport: {
            read: {
                url: GetLawFirmCertificationAPI,
                data: { iEnvID: localStorageService.get("userProfileData").EnvId }
            },
        }
    });
    
    $scope.LFCertSelectedValues = [];
    $("#FirmCertitems").kendoMultiSelect({
        dataTextField: "LawFirmCertificationDesc",
        dataValueField: "LawFirmCertificationID",
        value: $scope.searchSelectedValues,
        dataSource: sourceFirmCertification,
        dataBound: function () {
            var items = this.ul.find("li");
            setTimeout(function () {
                checkInputs(items);
            });
        },
        itemTemplate: "<input type='checkbox'/> #:data.LawFirmCertificationDesc#",
        // headerTemplate: "<div><input type='checkbox' id='divisionHeader'><label> Select All</label></div>",
        autoClose: false,
        // value: $scope.searchSelectedValues.listFirms,
        change: function () {
            var ChooseNotAnsID = -1;

            for (i = 0; i < this.dataItems().length; i++) {
                if (this.dataItems()[i].LawFirmCertificationDesc === 'Choose Not To Answer') {
                    ChooseNotAnsID = this.dataItems()[i].LawFirmCertificationID;
                }
            }

            if (ChooseNotAnsID >= 0) {
                var selVal = new Array(ChooseNotAnsID)
                this.value(selVal);
            }

            var items = this.ul.find("li");
            checkInputs(items);
        }
    });


    // Bind Other Timekeeper Identifier
    var checkInputs = function (elements) {
        elements.each(function () {
            var element = $(this);
            var input = element.children("input");

            input.prop("checked", element.hasClass("k-state-selected"));
        });
    };


    var sourceOtherTkIdentifier = new kendo.data.DataSource({
        transport: {
            read: {
                url: GetOtherTKIdentifierAPI,
                data: { iEnvID: localStorageService.get("userProfileData").EnvId }
            },
        }
    });


    $scope.searchSelectedValues = [];
    $("#ddlOtherTkitems").kendoMultiSelect({
        dataTextField: "EmpOtherTkIdentifierDesc",
        dataValueField: "EmpOtherTkIdentifierID",
        value: $scope.searchSelectedValues,
        dataSource: sourceOtherTkIdentifier,
        required: "required",
        dataBound: function () {
            var items = this.ul.find("li");
            setTimeout(function () {
                checkInputs(items);
            });
        },
        itemTemplate: "<input type='checkbox'/> #:data.EmpOtherTkIdentifierDesc#",
        // headerTemplate: "<div><input type='checkbox' id='divisionHeader'><label> Select All</label></div>",
        autoClose: false,
        // value: $scope.searchSelectedValues.listFirms,
        change: function () {

            var ChooseNotAnsID = -1;

            for (i = 0; i < this.dataItems().length; i++) {
                if (this.dataItems()[i].EmpOtherTkIdentifierDesc === 'Choose Not To Answer') {
                    ChooseNotAnsID = this.dataItems()[i].EmpOtherTkIdentifierID;
                }
            }

            if (ChooseNotAnsID >= 0) {
                var selVal = new Array(ChooseNotAnsID)
                this.value(selVal);
            }

            var items = this.ul.find("li");
            checkInputs(items);
        }
    });

    

    $("#PracticeDiv").kendoMultiSelect({
        dataTextField: "EmpPraticeAreaName",
        dataValueField: "EmpPraticeAreaID",
        loadOnDemandSettings: {
            enabled: true
        }, autoBind: false,
        dataSource: {
            transport: {
                read: {
                    url: GetPracticeAreasAPI,
                }
            }
        },
        virtualization: true,
        dataBound: function () {
            var items = this.ul.find("li");
            setTimeout(function () {
                checkInputs(items);
            });
        },
        itemTemplate: "<input type='checkbox'/> #:data.EmpPraticeAreaName#",
        headerTemplate: "<div><input type='checkbox' id='EmployeePracticeHeader'><label> Select All</label></div>",
        autoClose: false,
        // value: $scope.searchSelectedValues.listFirms,
        change: function () {
            if ($scope.lawfirmDetailEmployeeSource != undefined)
                $scope.lawfirmDetailEmployeeSource.at(0).dirty = true;
            var items = this.ul.find("li");
            checkInputs(items);
            if (this.value().length < 1) {
                this.refresh();
            }
        }
    });

    $('#EmployeePracticeHeader').click(function () {
        if ($(this).is(':checked')) {
            $('#PracticeDiv_listbox').find("li").each(function () {
                if ($(this).find("input").prop("checked") == false)
                    $(this).trigger("click");
            });
        } else {
            $('#PracticeDiv_listbox').find("li").each(function () {
                if ($(this).find("input").prop("checked") == true)
                    $(this).trigger("click");
            });
        }
    });

    $('#PracticecontainerDiv').keydown(function (e) {
        $("#EmployeePracticeHeader").attr("checked", false);
    });

    $(document).on('click', '.k-clear-value', function () {
        $("#EmployeePracticeHeader").prop('checked', false);
    });

    $scope.LoadLawFirmDetails = function ()
    {
        var dialogWindow = window.parent.$('#win1').data("kendoWindow");
        
        if (typeof (dialogWindow) != 'undefined' && dialogWindow)
            dialogWindow.title("Update Law Firm Detail Information");

        $.ajax({
            url: lawfirmCompanyDetailsAPI,
            data:
                {
                    iEnvId: localStorageService.get("userProfileData").EnvId,
                    sLawFirmID: localStorageService.get("userProfileData").CompanyId
                },
            dataType: "json",
            async: false,
            success: function (result) {
                //console.log(result);
                showLssMessage("Information", "Diversity details are mandatory. Please update details in all required fields.");
                
                result.Culture = (result.Culture === "") ? 'en-US' : result.Culture;

                $scope.CompanyData = result;
                $scope.CompanyData.Locale_id = $scope.CompanyData.LawLocaleId == '' ? "1" : $scope.CompanyData.LawLocaleId;
                $scope.CompanyData.AddressVerifiedByMelissa = false;
                $scope.statusInitialValueOnLawFirmEdit = $scope.CompanyData.Status;

                angular.forEach($scope.CompanyData.LawFirmCertData, function (value, key) {
                    $scope.LFCertSelectedValues.push(value.LawFirmCertificationID);
                });

                $('#FirmCertitems').data('kendoMultiSelect').value($scope.LFCertSelectedValues);

               
            }
        });
    }
    
    $scope.LoadLawFirmEmployeeDetails = function () {
        
        var dialogWindow = window.parent.$('#win1').data("kendoWindow");

        if (typeof (dialogWindow) != 'undefined' && dialogWindow)
            dialogWindow.title("Update Employee Detail Information");

        $.ajax({
            url: getlawfirmemployeedetailsAPI,
            data:
                {
                    iEnvId: localStorageService.get("userProfileData").EnvId,
                    sEmployeeNumber: localStorageService.get("userProfileData").EmployeeId
                },
            dataType: "json",
            async: false,
            success: function (result) {
                
                showLssMessage("Information", "Diversity details are mandatory. Please update details in all required fields.");

                $("#EmployeePhone").kendoMaskedTextBox({
                    mask: "(000) 000-0000"
                });
                $("#EmployeeCellPhone").kendoMaskedTextBox({
                    mask: "(000) 000-0000"
                });
                $("#EmployeeFax").kendoMaskedTextBox({
                    mask: "(000) 000-0000"
                });

              
                result.Culture = (result.Culture === "") ? 'en-US' : result.Culture;
                result.EmpGenderID = (result.EmpGenderID === "0") ? '' : result.EmpGenderID;
                result.EmpEthnicityID = (result.EmpEthnicityID === "0") ? '' : result.EmpEthnicityID;


                
                //if ($scope.LoggedInUserType === "C")
                //{
                //    result.OfficeID = result.OfficeID == 0 ? localStorageService.get("userProfileData").CorpOfficeId : result.OfficeID;
                //    result.CompanyID = localStorageService.get("userProfileData").CorpCompanyId;
                //}

                $scope.EmployeeData = result;
                $scope.statusInitialValueOnEmpStatus = $scope.EmployeeData.EmpStatus;

                angular.forEach($scope.EmployeeData.EmpOtherTkData, function (value, key) {
                    $scope.searchSelectedValues.push(value.EmpOtherTkID);
                });

                $('#ddlOtherTkitems').data('kendoMultiSelect').value($scope.searchSelectedValues);

                $scope.searchSelectedValues = [];
                PracticeID = $scope.EmployeeData.EmpPraticeAreaID
                var str = PracticeID.replace(/^[,\s]+|[,\s]+$/g, '');
                $scope.PracticeIDSplit = str.split(',');
                angular.forEach($scope.PracticeIDSplit, function (value, key) {
                    $scope.searchSelectedValues.push(value);
                });
                $("#PracticeDiv").data("kendoMultiSelect").value($scope.searchSelectedValues);
                
            },
            error:function (result)
            {
                
            }
        });
    }
    
    $scope.OnPageLoad();

    $scope.SavelawFirm =  function () 
    {
        var validator = $(".lawfirm-details").kendoValidator({
            rules: {
                ddlFirmCertitemsvalidation: function (input) {
                    if ($scope.DisplayDiversity)
                    {
                        if (input.is("[name='FirmCertitems']")) {
                        }

                        if (input.is("[name='FirmCertitems']") && ($("#FirmCertitems").data("kendoMultiSelect").value().length == 0)) {
                            return false;
                        }
                    }

                    return true;
                },
            },
            messages: {
                ddlFirmCertitemsvalidation: "Selection Required",
            }

        }).data("kendoValidator");

        if (validator.validate()) {

            var SelectedLFCertiItems = $('#FirmCertitems').data('kendoMultiSelect').value();
            $scope.CompanyData.LawFirmCertData = [];

            for (var i = 0 ; i < SelectedLFCertiItems.length; i++) {
                var ValTK = "" + SelectedLFCertiItems[i];
                $scope.CompanyData.LawFirmCertData.push({ LawFirmCertificationID: ValTK })
            }

            if ($scope.statusInitialValueOnLawFirmEdit != $scope.CompanyData.Status) {
                if ($scope.statusInitialValueOnLawFirmEdit == "A") {
                    var from = 'Active';
                    var to = 'Inactive';
                }
                else {
                    var from = 'Inactive';
                    var to = 'Active';
                }

                bootbox.dialog({
                    message: "The status code is changing from " + from + " to " + to + ". Do you wish to continue?",
                    title: "Legal Solutions Suite",
                    buttons: {
                        Yes: {
                            label: "Yes",
                            callback: function () {
                                $scope.CompanyData.LastUpdatedBy = localStorageService.get("userProfileData").EmployeeId;
                                $scope.UpdateLawFirmCompanyDetails({
                                    iEnvId: localStorageService.get("userProfileData").EnvId, sEmpNo: localStorageService.get("userProfileData").EmployeeId, Lawfirm: JSON.stringify($scope.CompanyData)
                                });
                            }
                        },
                        No: {
                            label: "No",
                            callback: function () {
                                // $scope.listViewLawFirm.dataSource.read();
                            }
                        }
                    }
                });
            }
            else {
                localStorageService.add("cDirty", 'false');
                $scope.CompanyData.LastUpdatedBy = localStorageService.get("userProfileData").EmployeeId;
                $scope.UpdateLawFirmCompanyDetails({
                    iEnvId: localStorageService.get("userProfileData").EnvId, sEmpNo: localStorageService.get("userProfileData").EmployeeId, Lawfirm: JSON.stringify($scope.CompanyData)
                });
            }
        }
                
     }
  

    $scope.UpdateLawFirmCompanyDetails = function (inputData) {

        $.ajax({
            url: updateLawFirmAPI,
            data: inputData,
            dataType: "json",
            async:false,
            success: function (result) {
                
                if (result === "False") {
                   // showLssMessage($scope.Labels.ErrorTitle, $scope.Labels.Msg5);
                  //  $scope.listViewLawFirm.edit($scope.listViewLawFirm.element.children().first());
                   // $scope.lawfirmDetailCompanySource.at(0).dirty = true;
                }
                else {

                    if (result.indexOf("#") !== -1) {
                       // localStorageService.add("cDirty", 'false');
                       //// $scope.cleanUpAfterAddLawfirm();
                       // var msgLFUpdateDXError = "Law Firm Office Information could not be transferred.";
                       // msgLFUpdateDXError = msgLFUpdateDXError + "<br/><br/>" + "\u2022" + "  " + result.split("#")[1];
                       // showLssNotification('', msgLFUpdateDXError, 'warning');
                    }
                    else {
                        //localStorageService.add("cDirty", 'false');
                        //$scope.cleanUpAfterAddLawfirm();
                        showLssNotification('', 'Data saved successfully', 'success');
                        $scope.HideLawfirm = true;
                        $scope.HideUser = false;

                        if ($scope.userdiversityupdated == '0' && $scope.ParentCompanyName.toUpperCase().indexOf("INTACT") < 0)
                            $scope.LoadLawFirmEmployeeDetails();
                        else
                            PopClose();
                        
                       

                    }
                }
                //  $scope.addOffice();
            }
            ,error:function(e)
            {
                
            }

        });
    }
    
    $scope.sourceGender = new kendo.data.DataSource({
        transport: {
            read: {
                url: GetGenderAPI,
                data: { iEnvID: localStorageService.get("userProfileData").EnvId }
            }
        }
    });

    $scope.sourceEthnicity = new kendo.data.DataSource({
        transport: {
            read: {
                url: GetEthnicityAPI,
                data: { iEnvID: localStorageService.get("userProfileData").EnvId }
            }
        }
    });
    
    $scope.State = new kendo.data.DataSource({
        transport: {
            read: function (options) {
                $.ajax({
                    url: getStateDataAPI,
                    
                    data: {
                        iEnvID: localStorageService.get("userProfileData").EnvId,
                        sCountryCode: $scope.CompanyData.CountryCode
                    },
                    async:false,
                    success: function (result) {
                        
                        options.success(result);
                    }
                });
            }

        }
    });
 
    $scope.CountryComboBoxOnChange = function (e) {
        
        var keyContactdropdownlist = $("#country").data("kendoComboBox");
        if (keyContactdropdownlist.selectedIndex == -1) {
            keyContactdropdownlist.value('');
        }
        $scope.CompanyData.StateId = "";
        var stateCmb = $("#state").data("kendoComboBox");
        stateCmb.dataSource.read({
        });
    }
    
    $scope.addLawFirmDataSource = {
        transport: {
            read: function (options) {
                $.ajax({
                    url: lawfirmAPI,
                    data: {
                        envID: localStorageService.get("userProfileData").EnvId,
                        companyID:  localStorageService.get("userProfileData").CompanyId,
                        companyCode: $scope.currentCompanyTypeCode
                        
                    },
                    dataType: "json",
                    success: function (result) {
                        options.success(result);
                        //$('#LawFirmComboBox').data("kendoComboBox").list.width("auto");
                    },
                    error: function (result) {
                        options.error(result);
                    }
                });
            }
        }
    };

    

    $scope.sourceContacts1 = new kendo.data.DataSource({
        transport: {
            read: {
                url: GetPracticeAreasAPI
            }
        }
    });

   

    //$scope.logonStatusDataSource = new kendo.data.DataSource({
    //    data: [
    //{
    //    LogonStatusID: "", LogonStatusName: "None"
    //},
    //{
    //    LogonStatusID: "A", LogonStatusName: "Active"
    //},
    //    {
    //        LogonStatusID: "I", LogonStatusName: "Inactive"
    //    },
    //        {
    //            LogonStatusID: "L", LogonStatusName: "Locked"
    //        }
    //    ]
    //});
    
  
    
    $scope.SaveEmployee = function ()
    {
        //if (1 == 1) {
        //if (typeof $scope.EmployeeData.EmployeePracticeArea != 'undefined' && $scope.EmployeeData.EmployeePracticeArea != null) {
        //        options.models[0].EmpPraticeAreaID = options.models[0].EmployeePracticeArea.EmpPraticeAreaID;
        //        options.models[0].EmpPraticeAreaName = options.models[0].EmployeePracticeArea.EmpPraticeAreaName;
        //    }
        //var prevCompanyID = $scope.openedLawFirmId;
        //options.models[0].OfficeID = $('#officedivID').data("kendoComboBox").value();
        //options.models[0].CompanyID = prevCompanyID;

        var validator = $(".employee-details").kendoValidator({
            rules: {
                selectionRequired: function (input) {
                    if ((input.is("[name='employeeLawFirmComboBox']") || input.is("[name='employeeOfficeComboBox']")) && input[0].value === "") {

                        return false;
                    }

                    return true;
                },
              
                firstnamevalidation: function (input) {
                    if (input.is("[name='FirstName']") && input[0].value === '') {

                        return false;
                    }
                    return true;
                },
                lastnamevalidation: function (input) {
                    if (input.is("[name='LastName']") && input[0].value === '') {
                        return false;
                    }
                    return true;
                },
                
                usergroupvalidation: function (input) {
                    
                            if (input.is("[name='UserGroupCode']") && input[0].value === '') {

                                return false;
                            }
                    
                    return true;
                },
               
                passwordvalidation: function (input) {
                          if (input.is("[name='txtPassword']") && input[0].value === '') {

                                return false;
                            }
               
                    return true;
                },
               
                ddlEmployeeGendervalidation: function (input) {
                    if ($scope.DisplayDiversity) {
                        if (input.is("[name='EmployeeGender']") && input[0].value === '0') {
                            return false;
                        }
                        if (input.is("[name='EmployeeGender']") && ($("#EmployeeGender").data("kendoComboBox").text() || '') == "") {
                            return false;
                        }
                    }


                    return true;
                },
                ddlEmployeeEthnicityvalidation: function (input) {
                    if ($scope.DisplayDiversity) {
                        if (input.is("[name='EmployeeEthnicity']") && input[0].value === '0') {
                            
                            return false;
                        }
                        if (input.is("[name='EmployeeEthnicity']") && ($("#EmployeeEthnicity").data("kendoComboBox").text() || '') == "") {
                            return false;
                        }
                    }

                    return true;
                },
                ddlEmployeeddlOtherTkitemsvalidation: function (input) {

                    if ($scope.DisplayDiversity) {
                        if (input.is("[name='ddlOtherTkitems']")) {
                        }

                        if (input.is("[name='ddlOtherTkitems']") && ($("#ddlOtherTkitems").data("kendoMultiSelect").value().length == 0)) {
                            return false;
                        }
                    }

                    return true;
                },
            },
            messages: {
                passwordvalidation: "Password is required.",
                usergroupvalidation: "Selection required",
                //EmployeePracticeAreavalidation: "Selection required",
                ddlEmployeeGendervalidation: "Selection Required",
                ddlEmployeeEthnicityvalidation: "Selection Required",
                ddlEmployeeddlOtherTkitemsvalidation: "Selection Required",
                lastnamevalidation: "Last Name is required",
                firstnamevalidation: "First Name is required"
            }

        }).data("kendoValidator");

        if(validator.validate())
        {
            var prevCompanyID = $scope.EmployeeData.CompanyID
            
            // options.models[0].UserID = $("#UserID").val();
            //options.models[0].LoginStatusCode = $('#LoginStatusCode').data("kendoComboBox").value();
            var SelectedOtherTKItems = $('#ddlOtherTkitems').data('kendoMultiSelect').value();
            $scope.EmployeeData.EmpOtherTkData = [];
            for (var i = 0 ; i < SelectedOtherTKItems.length; i++) {
                var ValTK = "" + SelectedOtherTKItems[i];
                $scope.EmployeeData.EmpOtherTkData.push({ EmpOtherTkID: ValTK })
            }

            var PracId = "";
            $scope.Practiceitems = $('#PracticeDiv').data("kendoMultiSelect").value();
            angular.forEach($scope.Practiceitems, function (value, key) {
                if (value != 0)
                    PracId = PracId + value + ',';
            });

            var empractID = PracId.slice(0, -1);
            //var multiDataItems = $('#PracticeDiv').data("kendoMultiSelect").dataItems();
            //for (var i = 0; i < multiDataItems.length; i++) {
            //    currentEmpPractice = currentEmpPractice + multiDataItems[i].EmpPraticeAreaName + ",";
            //}

            var EmpPractName = "";

            $scope.EmployeeData.EmpPraticeAreaID = empractID;
            $scope.EmployeeData.EmpPraticeAreaName = EmpPractName;
            $scope.EmployeeData.isBaseUser = 'B';

            if ($scope.statusInitialValueOnEmpStatus != $scope.EmployeeData.EmpStatus) {
                if ($scope.statusInitialValueOnEmpStatus == "A") {
                    var from = 'Active';
                    var to = 'Inactive';
                }
                else {
                    var from = 'Inactive';
                    var to = 'Active';
                }
                localStorageService.add("cDirty", 'false');
               // var corpEditData = $scope.FillCorpDetailsForEdit(prevCompanyID);
                bootbox.dialog({
                    message: "The employee status is changing from " + from + " to " + to + ". Do you wish to continue?",
                    title: "Legal Solutions Suite",
                    buttons: {
                        Yes: {
                            label: "Yes",
                            callback: function () {
                                $scope.EmployeeData.LastUpdatedBy = localStorageService.get("userProfileData").EmployeeId;
                                $scope.UpdateLawFirmEmployeeDetails({ iEnvId: localStorageService.get("userProfileData").EnvId, sEmpNo: localStorageService.get("userProfileData").EmployeeId, LawfirmEmployee: JSON.stringify($scope.EmployeeData) });
                            }
                        },
                        No: {
                            label: "No",
                            callback: function () {
                                //$scope.listViewEmployee.edit($scope.listViewEmployee.element.children().first());
                                //$scope.lawfirmDetailEmployeeSource.at(0).dirty = true;
                                //localStorageService.add("cDirty", 'true');
                            }
                        }
                    }
                });
            }
            else {
               // var corpEditData = $scope.FillCorpDetailsForEdit(prevCompanyID);
                $scope.EmployeeData.LastUpdatedBy = localStorageService.get("userProfileData").EmployeeId;
                $scope.UpdateLawFirmEmployeeDetails({ iEnvId: localStorageService.get("userProfileData").EnvId, sEmpNo: localStorageService.get("userProfileData").EmployeeId, LawfirmEmployee: JSON.stringify($scope.EmployeeData) });
            }
        }
            //}
        
    }

    $scope.EmployeeLawFirmComboBoxChange = function (e) {
        var employeeOffice = localStorageService.get("employeeOffice");
        if (typeof $scope.EmployeeLawFirmCtrl.selectedIndex === 'undefined' || $scope.EmployeeLawFirmCtrl.selectedIndex === -1 || $scope.EmployeeLawFirmCtrl.value() === "") {
            $scope.EmployeeLawFirmCtrl.selectedIndex = -1;
            $scope.EmployeeLawFirmCtrl.value("");

            $scope.EmployeeOfficeCtrl.setDataSource();
            //$scope.EmployeeOfficeCtrl.dataSource.add({
            //    Office: "Must Select Division First", OfficeID: "0"
            //});
            $scope.EmployeeOfficeCtrl.select(0);
        }
        else {
            var companyID = $('#employeeLawFirmComboBox').data("kendoComboBox").value();
            if (companyID == 0) {
                $scope.EmployeeOfficeCtrl.setDataSource();
                //$scope.EmployeeOfficeCtrl.dataSource.add({
                //    Office: "Must Select Division First", OfficeID: "0"
                //});
                $scope.EmployeeOfficeCtrl.select(0);
            }
            else {
                var dataSource = new kendo.data.DataSource({
                    transport: {
                        read: {
                            url: lawfirmOfficeAPI,
                            data: {
                                EnvID: localStorageService.get("userProfileData").EnvId,
                                DivID: companyID,
                                EmpCode: localStorageService.get("userProfileData").EmployeeId
                            }
                        }
                    }
                });
                $scope.EmployeeOfficeCtrl.setDataSource(dataSource);
                $scope.EmployeeOfficeCtrl.input.attr("placeholder", "No Selection");
                $scope.EmployeeOfficeCtrl.value("");
                if (employeeOffice != null && employeeOffice != "undefined")
                    $('#employeeOfficeComboBox').data("kendoComboBox").text(employeeOffice);

                console.log($scope.isBillable);
            }
        }
        $scope.getPreferredFirmInfoData();
    }
    $scope.LoginStatusCodeComboBoxChange = function (e) {
        var logonStatusVal = $('#LoginStatusCode').data("kendoComboBox").value();
        if (logonStatusVal === "A") {
            document.getElementById('UserID').removeAttribute('disabled');
            document.getElementById('UserID').setAttribute('required', 'required');

            if ($scope.LoggedInUserType == 'D' && $('#cbCorpEmpOnly').is(":checked")) {
                document.getElementById('UserID').removeAttribute('required');
                $("#UserID_validationMessage").hide();
            }
        }
        else {
            document.getElementById('UserID').removeAttribute('required');
            //document.getElementById("UserID_validationMessage").style.display = "none";
            document.getElementById('UserID').setAttribute('disabled', 'disabled');
            if ($scope.LoggedInUserType != 'D' && $('#cbshowUserInfo').is(":checked")) {
                document.getElementById('UserID').removeAttribute('disabled');
                document.getElementById('UserID').setAttribute('required', 'required');
            }
        }
        localStorageService.add("logonStatusVal", logonStatusVal);
    }

    

    $scope.UpdateLawFirmEmployeeDetails = function (inputData) {

       // $scope.checkboxModel.AddTkRates = JSON.parse(inputData.LawfirmEmployee).AddTkRates;
        $.ajax({
            url: updateLawFirmEmployeeAPI,
            data: inputData,
            dataType: "json",
            async:false,
            success: function (data, textStatus, xhr)
            {

                if (data.indexOf("#") != -1)
                {
                    var errorMessage = "";
                    var Errors = new Array();
                    Errors = data.split('#');

                    errorMessage = "Attorney Information could not be transferred.";
                    for (i = 1; i < Errors.length; i++) {
                        errorMessage = errorMessage + "Error" + " \n" + Errors[i];
                    }
                    bootbox.alert({
                        message: errorMessage, title: "Information"
                    });

                    data = Errors[0];
                }

                switch (data) {
                    case "-1":
                        showLssMessage($scope.Labels.ErrorTitle, $scope.Labels.LawfirmEmployeeNameAlreadyExistsMsg);
                        //$scope.listViewEmployee.edit($scope.listViewEmployee.element.children().first());
                        //$scope.lawfirmDetailEmployeeSource.at(0).dirty = true;
                        break;
                    case "-2":
                        showLssMessage($scope.Labels.ErrorTitle, $scope.Labels.LawfimrEmployeeCodeAlreadyExistsMsg);
                        //$scope.listViewEmployee.edit($scope.listViewEmployee.element.children().first());
                        //$scope.lawfirmDetailEmployeeSource.at(0).dirty = true;
                        break;
                    case "-3":
                        showLssMessage($scope.Labels.ErrorTitle, $scope.Labels.DuplicateUserIdMsg);
                        //$scope.listViewEmployee.edit($scope.listViewEmployee.element.children().first());
                        //$scope.lawfirmDetailEmployeeSource.at(0).dirty = true;
                        break;
                    case "-4":
                        showLssMessage($scope.Labels.ErrorTitle, $scope.Labels.Msg3);
                        //$scope.listViewEmployee.edit($scope.listViewEmployee.element.children().first());
                        //$scope.lawfirmDetailEmployeeSource.at(0).dirty = true;
                        break;
                    default:
                        //$scope.lawfirmDetailOfficeSource.read();
                        //localStorageService.add("cDirty", 'false');
                        //if ($scope.checkboxModel.AddAnotherEmployee) {
                        //    $scope.addEmployee();
                        //} else if ($scope.checkboxModel.AddTkRates) {
                        //    $scope.addRate($scope.currentLawfirm, $scope.currentOfficeID, $scope.currentEmployeeID);
                        //} else {
                        //    $scope.flag = 0;
                        //    $scope.cleanUpAfterAddEmployee();
                        //}
                        showLssMessage('Information', 'Data saved successfully');
                        PopClose();
                        break;
                }
            },
            error: function () { showLssNotification('', 'An error occurred', 'danger'); }
        });
    }
    
    /*
    $("#ddlNTimekeeperCategory").kendoComboBox({
        autoBind: true,
        autoWidth: true,
        //placeholder: "Selection Required",
        dataTextField: "TIMEKEEPER_CATEGORY_DESC",
        dataValueField: "TIMEKEEPER_CATEGORY_CD",
        dataSource: {
            type: "json",
            transport: { 
                read: {
                    url: getTimekeeperCategoryCodesAPI
                }
            },
            requestEnd: function (e) {
            }
        },
        index: 0,
        change: function (e) {
            //$scope.getPreferredFirmInfoData();
        }
    });

    //Start Practice Area
    $scope.pracAreaGridOptions = jQuery.extend({
    }, commonLssService.lssGridConfig('LSS Corp Practice Area Grid', 'pracAreaGrid'));
    $scope.pracAreaGridOptions.pageable = false;
    $scope.pracAreaGridOptions.filterable = false;
    $scope.pracAreaGridOptions.sortable = false;
    $scope.pracAreaGridOptions.groupable = false;
    $scope.pracAreaGridOptions.autoBind = false;
    $scope.pracAreaGridOptions.editable = {
        mode: 'inline',
    };
    $scope.pracAreaGridOptions.dataBound = onDataBoundPracArea;
    $scope.pracAreaGridOptions.edit = function (e) {


    }
    $scope.pracAreaGridOptions.cancel = function () {

    }

    $scope.LoadCorpPracArea = new kendo.data.DataSource({
        type: "json",
        transport: {
            read: function (options) {
                options.success($scope.corpPracArea);
            }
        },
        schema: {
            model: {
                id: "SUPPORT_DATA_ID",
                fields: {

                }
            }
        },


    });
    $scope.pracAreaGridOptions.dataSource = $scope.LoadCorpPracArea;
    $scope.pracAreaGridOptions.columns = [
{
    field: "isChecked", title: " ", menu: false, template: '<input id="#= sid #" type="checkbox" ng-disabled ="isCorpEmpOKPresssed" #= isChecked ? \'checked="checked"\' : "" # class="chkbxPrac" />', width: 110
},
        {
            field: "SUPPORT_DATA_ID", hidden: true, menu: false
        },
{
    field: "SUPPORT_DATA_NAME", title: "Language"
}
    ];

    function onDataBoundPracArea(kendoEvent) {
        
        $("#pracAreaGrid .k-grid-content").on("change", "input.chkbxPrac", function (e) {
            
            var checked = e.target.checked;
            var grid = $("#pracAreaGrid").data("kendoGrid"),
            dataItem = grid.dataItem($(e.target).closest("tr"));
            //if (!$scope.IsNewEmpCorp) {
            //    $scope.lawfirmDetailEmployeeSource.at(0).dirty = true;
            //}
            if (checked) {
                if ($('#ddlPracArea').data("kendoComboBox").value() != dataItem.SUPPORT_DATA_ID.toString()) {
                    dataItem.isChecked = true;
                    dataItem.dirty = true;
                }
                else {
                    dataItem.isChecked = false;
                    e.target.checked = false;
                    showLssNotification('', dataItem.SUPPORT_DATA_NAME + ' cannot be selected in both lists.', 'danger');
                }
            }
            else {
                dataItem.isChecked = false;
                dataItem.dirty = true;
            }

        });
        if (!$scope.IsNewEmpCorp) {
            $scope.GetprimarylangInd();
        }
    }

    $scope.GetprimarylangInd = function () {
        
        $.ajax({
            url: SetSingleEmployeeSupportDataAPI,
            data: {
                employeeID: localStorageService.get("userProfileData").EmployeeId,
                typeCD: 'LANGUAGE~PRACTAREA'
            },

            dataType: "json",
            success: function (result) {
                
                result = result.slice(0, -1).split("^");
                if (result.length > 0) {
                    $('#ddlPrimLang').data("kendoComboBox").value(result[0]); // Primary Language
                    var grid = $("#secLangGrid").data("kendoGrid");

                    angular.forEach(result[1].substring(1, result[1].length).split("~"), function (value, key) {
                        angular.forEach(grid.dataSource.data(), function (value1, key1) {
                            if (value == value1.SUPPORT_DATA_ID) {
                                $("#chkbx" + value).prop("checked", true);
                                value1.isChecked = true;
                                value1.dirty = true;
                            }
                        });
                    });

                    $('#ddlPracArea').data("kendoComboBox").value(result[2]); // Primary Prac Area

                    var grid1 = $("#pracAreaGrid").data("kendoGrid");
                    angular.forEach(result[3].substring(1, result[3].length).split("~"), function (value, key) {
                        angular.forEach(grid1.dataSource.data(), function (value1, key1) {
                            if (value == value1.SUPPORT_DATA_ID) {
                                $("#chkbxPrac" + value).prop("checked", true);
                                value1.isChecked = true;
                                value1.dirty = true;
                            }
                        });
                    });
                }
            },
            error: function (result) {

            }
        });
    }
    */
    /*End*/
    /*

    $("#ddlPracArea").kendoComboBox({
        autoBind: true,
        autoWidth: true,
        //placeholder: "Selection Required",
        dataTextField: "SUPPORT_DATA_NAME",
        dataValueField: "SUPPORT_DATA_ID",
        dataSource: {
            type: "json",
            transport: {
                read: {
                    url: GetSupportDataAPI,
                    data: {
                        supportType: 'PRACTAREA' //localStorageService.get("userProfileData").CompanyTypeCode
                    }
                }
            },
            requestEnd: function (e) {
                $scope.corpPracArea = e.response;
                angular.forEach($scope.corpPracArea, function (value2, key2) {
                    value2.isChecked = false;
                    value2.sid = 'chkbxPrac' + value2.SUPPORT_DATA_ID;
                });
                var grid = $("#pracAreaGrid").data("kendoGrid");
                grid.dataSource.read();

                e.response.unshift({
                    SUPPORT_DATA_NAME: "Not Selected", SUPPORT_DATA_ID: "0"
                });
            }
        },
        index: 0,
        change: function (e) {
            var grid = $("#pracAreaGrid").data("kendoGrid");
            
            onChangeForPracAndLang(grid, ($('#ddlPracArea').data("kendoComboBox").value() || 0));
        }
    });

    function onChangeForPracAndLang(grid, val) {
        
        var checkedGridData = $filter('filter')(grid.dataSource.data(), {
            'isChecked': true
        });

        var result = $filter('filter')(checkedGridData, {
            'SUPPORT_DATA_ID': val
        });

        if (result.length > 0) {
            angular.forEach(result, function (value2, key2) {
                $('#' + value2.sid).prop('checked', false);
                value2.isChecked = false;
                value2.dirty = true;
                showLssNotification('', value2.SUPPORT_DATA_NAME + ' cannot be selected in both lists.', 'danger');
            });
        }
    }

    //Second
    $scope.SecLangGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Corp Primary Language Grid', 'secLangGrid'));
    $scope.SecLangGridOptions.pageable = false;
    $scope.SecLangGridOptions.filterable = false;
    $scope.SecLangGridOptions.sortable = false;
    $scope.SecLangGridOptions.groupable = false;
    $scope.SecLangGridOptions.autoBind = false;
    $scope.SecLangGridOptions.editable = {
        mode: 'inline',
    };
    $scope.SecLangGridOptions.dataBound = onDataBoundAltMat;
    $scope.SecLangGridOptions.edit = function (e) {


    }
    $scope.SecLangGridOptions.cancel = function () {

    }

    $scope.LoadCorpPrimLang = new kendo.data.DataSource({
        type: "json",
        transport: {
            read: function (options) {
                options.success($scope.corpLangProf);
            }
        },
        schema: {
            model: {
                id: "SUPPORT_DATA_ID",
                fields: {

                }
            }
        },


    });
    $scope.SecLangGridOptions.dataSource = $scope.LoadCorpPrimLang;
    $scope.SecLangGridOptions.columns = [
    {
        field: "isChecked", title: " ", menu: false, template: '<input id="#= sid #" ng-disabled ="isCorpEmpOKPresssed" type="checkbox" #= isChecked ? \'checked="checked"\' : "" # class="chkbx" />', width: 110
    },
    {
        field: "SUPPORT_DATA_ID", hidden: true, menu: false
    },
        {
            field: "SUPPORT_DATA_NAME", title: "Language"
        }
    ];

    function onDataBoundAltMat(kendoEvent) {
        $("#secLangGrid .k-grid-content").on("change", "input.chkbx", function (e) {
            var checked = e.target.checked;
            var grid = $("#secLangGrid").data("kendoGrid");
            dataItem = grid.dataItem($(e.target).closest("tr"));
            //if (!$scope.IsNewEmpCorp) {
            //    $scope.lawfirmDetailEmployeeSource.at(0).dirty = true;
            //}
            if (checked) {
                if ($('#ddlPrimLang').data("kendoComboBox").value() != dataItem.SUPPORT_DATA_ID.toString()) {
                    dataItem.isChecked = true;
                    dataItem.dirty = true;
                }
                else {
                    dataItem.isChecked = false;
                    e.target.checked = false;
                    showLssNotification('', dataItem.SUPPORT_DATA_NAME + ' cannot be selected in both lists.', 'danger');
                }
            }
            else {
                dataItem.isChecked = false;
                dataItem.dirty = true;
            }

        });
    }
    */
    /*End*/
    
    
    /*
    $("#ddlPrimLang").kendoComboBox({
        autoBind: true,
        autoWidth: true,
        //placeholder: "Selection Required",
        dataTextField: "SUPPORT_DATA_NAME",
        dataValueField: "SUPPORT_DATA_ID",
        dataSource: {
            type: "json",
            transport: {
                read: {
                    url: GetSupportDataAPI,
                    data: {
                        supportType: 'LANGUAGE' //localStorageService.get("userProfileData").CompanyTypeCode
                    }
                }
            },
            requestEnd: function (e) {
                $scope.corpLangProf = e.response;
                angular.forEach($scope.corpLangProf, function (value2, key2) {
                    value2.sid = 'chkbx' + value2.SUPPORT_DATA_ID;
                    value2.isChecked = false;
                });
                var grid = $("#secLangGrid").data("kendoGrid");
                grid.dataSource.read();

                e.response.unshift({
                    SUPPORT_DATA_NAME: "Not Selected", SUPPORT_DATA_ID: "0"
                });
            }
        },
        index: 0,
        change: function (e) {
            var grid = $("#secLangGrid").data("kendoGrid");
            onChangeForPracAndLang(grid, ($('#ddlPrimLang').data("kendoComboBox").value() || 0));
        }
    });
     
    $scope.FillCorpDetailsForEdit = function (prevCompanyID) {
        
        var obj = new Object();
        obj.CempUserID = $scope.UserIdCurrentRow || 0;
        obj.LoginStatusCode = $("#LoginStatusCode").val();
        obj.CemployeeId = 0;
        obj.CTkCatCd = $('#ddlNTimekeeperCategory').data("kendoComboBox").value();
        obj.CDeptCd = '';
        obj.CbusentityId = 0;
        obj.CManagerId = 0;//in case of add it is always as 0
        obj.CCompanyId = prevCompanyID;// Need to check how both company id  can work
        obj.COfficeId = $('#officedivID').data("kendoComboBox").value();
        if($scope.LoggedInUserType == "C")
            $scope.EmployeeData.OfficeID = $('#officedivID').data("kendoComboBox").value();

        if ($('#ddLCorpUserGroup').data("kendoComboBox").text() == '' && $('#UserGroupCode').data("kendoComboBox").value() != '') {
            obj.COfficeId = 0;
            obj.CCompanyId = 0;
        }
        obj.CPassword = $("#txtPassword").val();
        obj.CCorpUserGroupCd = $('#ddLCorpUserGroup').data("kendoComboBox").text() == '' ? 0 : ($('#ddLCorpUserGroup').data("kendoComboBox").value() || 0);
        obj.companyTypeCode = 'L';
        obj.CnewPassword = false; //in case of add new employee, it will always be true  
        if ($("#txtPassword").val() != $scope.OldPostPassword) {
            obj.CnewPassword = true;
        }
        obj.CSyndicateAccess = -1;
        obj.CEmailType = 0;
        obj.CReminderEmailType = '';
        obj.CMMInd = objMMAccessData.mmind || 0;
        obj.CMMReadOnlyInd = objMMAccessData.readonly || 0;
        obj.CEmployment = objMMAccessData.employment || 0;
        obj.CLitigation = objMMAccessData.litigation || 0;
        obj.CRegulatory = objMMAccessData.regulatory || 0;
        obj.Csubpoenas = objMMAccessData.subpoenas || 0;
        obj.CallBusinessUnitInd = objMMAccessData.allBusinessUnitInd || 0;
        obj.CallSpecificBusinessUnitInd = objMMAccessData.allSpecificBusinessUnitInd || 0;
        obj.CAddCheckedSpecificUnit = objMMAccessData.AddCheckedSpecificUnit || '';
        
        obj.CPrimaryLangID = $('#ddlPrimLang').data("kendoComboBox").value() || 0;
        
        obj.CPrimaryPracAreaID = $('#ddlPracArea').data("kendoComboBox").value() || 0;

        var grid = $("#secLangGrid").data("kendoGrid");
        var checkedGridData = $filter('filter')(grid.dataSource.data(), {
            'isChecked': true
        });

        var CSecondaryLangID = "";
        angular.forEach(checkedGridData, function (value, key) {
            CSecondaryLangID += value.SUPPORT_DATA_ID + "~";
        });

        obj.CSecondaryLangID = CSecondaryLangID.toString().slice(0, -1);

        var grid1 = $("#pracAreaGrid").data("kendoGrid");
        var checkedGridData1 = $filter('filter')(grid1.dataSource.data(), {
            'isChecked': true
        });

        var CPracAreaID = "";
        angular.forEach(checkedGridData1, function (value, key) {
            CPracAreaID += value.SUPPORT_DATA_ID + "~";
        });

        obj.CSecondaryPracID = CPracAreaID.toString().slice(0, -1);
        return JSON.stringify(obj);
        //End
    }


    $scope.bindCorpUserGroup = function () {
        $("#ddLCorpUserGroup").kendoComboBox({
            autoBind: true,
            autoWidth: true,
            placeholder: "Selection Required",
            dataTextField: "USER_GROUP_CD",
            dataValueField: "USER_GROUP_ID",
            dataSource: {
                type: "json",
                transport: {
                    read: {
                        url: getCorpUserGroupsAPI,
                        data: {
                            sCompanyTypeCd: 'L'
                        }
                    }
                },
                requestEnd: function (e) {

                }
            },
            change: function (e) {
                if ($scope.LoggedInUserType == 'D') {
                    var label = $('#userIdLabel');
                    document.getElementById('UserID').removeAttribute('disabled');
                    document.getElementById('UserID').setAttribute('required', 'required');
                    if (typeof label !== 'undefined' && !label.hasClass('requiredFieldLabel')) {
                        label.addClass('requiredFieldLabel');
                    }
                    if ($("#ddLCorpUserGroup").data("kendoComboBox").text() == '') {
                        $scope.isCorpReq = false;
                        if ($("#UserGroupCode").data("kendoComboBox").text() == '') {
                            $scope.isCommonReq = false;
                        }
                        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                            $scope.$apply();
                        }
                    }
                    else {
                        $scope.isCorpReq = true;
                        $scope.isCommonReq = true;
                        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                            $scope.$apply();
                        }
                    }
                }
            }
        });
    }();

    $scope.FailedLoginCount = 0;
    $scope.CorpEditgroup = "";
    $scope.generateRandomPass = function () {
        $.ajax({
            url: getRandomPasswordAPI,
            data: {
                userId: $('#UserID').val()
            },

            dataType: "json",
            success: function (result) {
                $scope.passVal = result;
                bootbox.dialog({
                    title: 'Password Info',
                    message: '<div class="row">  ' +
                '<div class="col-md-12"> ' +
    '<form class="form-horizontal"> ' +
    '<div class="form-group"> ' +
'<div class="col-md-4"><label style="font-weight: 500 !important" for="name">The user"s password is</label></div>' +
'<div id="folderAddDiv" class="col-md-8"> ' +
'<input id="name" class-"form-control" name="name" type="text" disabled value="' + $scope.passVal + '" class="form-control input-md"> ' +
         '</div> ' +
        '</div> ' +
'</form> </div>  </div>',
                    buttons: {
                        success: {
                            label: "OK",
                            className: "btn-info",
                            callback: function () {
                                //$scope.txtPassword = $scope.passVal;
                                $("#txtPassword").val($scope.passVal);
                                if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                                    $scope.$apply();
                                }
                            }
                        },
                        Cancel: {
                            label: "Cancel",
                            className: "btn-info",
                            callback: function () {
                            }
                        }
                    }
                });
            },
            error: function (result) {

            }
        });

    }
    */
    /*Start: Corp section*/
    /*
    $scope.clickShowUserInfo = function (e) {
        
        var label = $('#userIdLabel');
        if ($('#cbshowUserInfo').is(":checked")) {
            $scope.cbshowUserInfo = true;
        }
        else {
            $scope.cbshowUserInfo = false;
        }
        if ($scope.LoggedInUserType != 'D') {
            if ($('#cbshowUserInfo').is(":checked")) {
                document.getElementById('UserID').removeAttribute('disabled');
                document.getElementById('UserID').setAttribute('required', 'required');
                if (typeof label !== 'undefined' && !label.hasClass('requiredFieldLabel')) {
                    label.addClass('requiredFieldLabel');
                }
            }
            else {
                document.getElementById('UserID').setAttribute('disabled', 'disabled');
                document.getElementById('UserID').removeAttribute('required');
                if (typeof label !== 'undefined' && label.hasClass('requiredFieldLabel')) {
                    $('#userIdLabel').removeClass('requiredFieldLabel');
                }
                $("#UserID_validationMessage").hide();
            }
        }
    }

    $scope.clickCorpEmpOnly = function (e) {
        if ($('#cbCorpEmpOnly').is(":checked")) {
            $scope.cbCorpEmpOnly = true;
            //$scope.isCommonReq = true;
        }
        else {
            $scope.cbCorpEmpOnly = false;
            //$scope.isCommonReq = true;
        }
        $scope.isCommonReq = true;
    }
   
    $scope.mmAccessClick = function () {
        $scope.objMMAccessDatabkp = JSON.stringify(objMMAccessData);
        sessionStorage.setItem("mmAccessData", JSON.stringify(objMMAccessData));
        var _url = returnAppUrl(true) + "?popup=/Corp/Admin/CorpMMAccessLookUp";
        showInModalWindow($("#dialogMMAccess"), "Matter Management", _url, $(window).width() - 650 + "px", $(window).height() - 380 + "px", null, $scope.onMMAccessClose);
    }

    $scope.GetMmAccess = function () {
        $.ajax({
            url: getUserMMAccessAPI,
            data: {
                UserId: localStorageService.get("userProfileData").UserTId || 0
            },

            dataType: "json",
            success: function (result) {

                for (var i = 0; i < result.CorpMMAccessVM.length; i++) {
                    switch (result.CorpMMAccessVM[i].Support_Data_Value) {
                        case 'LIT':
                            objMMAccessData.litigation = "1";
                            break;
                        case 'EMPLAW':
                            objMMAccessData.employment = "1";
                            break;
                        case 'REG':
                            objMMAccessData.regulatory = "1";
                            break;
                        case 'SUB':
                            objMMAccessData.subpoenas = "1";
                            break;
                    }
                }
                if (result.CorpMMAccessBusinessVM.length > 0) {
                    objMMAccessData.mmind = result.CorpMMAccessBusinessVM[0].MM_IND;
                    objMMAccessData.readonly = result.CorpMMAccessBusinessVM[0].MMREADONLY_IND;
                    if (objMMAccessData.mmind == "1") {
                        if (result.CorpMMAccessBusinessVM.length == 1 && result.CorpMMAccessBusinessVM[0].SUPPORT_DATA_ID == 0
                        && result.CorpMMAccessBusinessVM[0].SUPPORT_DATA_VALUE == "") {
                            objMMAccessData.allBusinessUnitInd = "1";
                        }
                        else {
                            var str = "";
                            objMMAccessData.allSpecificBusinessUnitInd = "1";
                            for (var i = 0; i < result.CorpMMAccessBusinessVM.length; i++) {
                                str = str + result.CorpMMAccessBusinessVM[i].SUPPORT_DATA_VALUE + ',';
                            }
                            objMMAccessData.AddCheckedSpecificUnit = str.slice(0, -1);
                        }
                    }
                }

            },
            error: function (result) {

            }
        });
    }
    $scope.onMMAccessClose = function () {
        objMMAccessData = JSON.parse(sessionStorage.getItem("mmAccessData"));
        // $scope.objMMAccessDatabkp = JSON.stringify(objMMAccessData);
        if (JSON.stringify(objMMAccessData) != $scope.objMMAccessDatabkp) {
            //if (!$scope.IsNewEmpCorp) {
            //    $scope.lawfirmDetailEmployeeSource.at(0).dirty = true;
            //}
        }

        if ($("#dialogMMAccess") !== undefined && $("#dialogMMAccess").data("kendoWindow")) {
            var dialog = $("#dialogMMAccess").data("kendoWindow");
            dialog.destroy();
            $("<div id='dialogMMAccess'></div>").insertAfter("#dialogMMAccessCont");
        }
    }*/
    $scope.bindEmployeeData = function () {
        $.ajax({
            url: getEmployeeInfoDataAPI,
            data: {
                CompanyId:  localStorageService.get("userProfileData").CompanyId,
                OfficeId: localStorageService.get("userProfileData").OfficeId,
                EmployeeId: localStorageService.get("userProfileData").EmployeeId,
                UserId: localStorageService.get("userProfileData").UserTId || 0
            },

            dataType: "json",
            success: function (result) {
                if (result[0].CorpEmpInfoVM.length > 0) {

                }
                
                if (result[0].CorpUserInfoVM.length > 0) {
                    $scope.cbshowUserInfo = true;
                    $('#cbshowUserInfo').prop('checked', true);
                    if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                        $scope.$apply();
                    }
                    $scope.FailedLoginCount = result[0].CorpUserInfoVM[0].FAILED_LOGIN_COUNT;

                    if (result[0].CorpUserInfoVM[0].USER_GROUP_ID != 0) {
                        $('#ddLCorpUserGroup').data("kendoComboBox").value(result[0].CorpUserInfoVM[0].USER_GROUP_ID);
                    }
                    $scope.lblCorpUserGroup = result[0].CorpUserInfoVM[0].USER_GROUP;

                    $scope.OldPostPassword = result[0].CorpUserInfoVM[0].PASSWORD;
                    $("#txtPassword").val(result[0].CorpUserInfoVM[0].PASSWORD);

                }
                else {
                    $scope.cbshowUserInfo = false;
                    $scope.hasUserData = false;
                }
                if ($scope.LoggedInUserType == 'D') {
                    if ($("#UserGroupCode").data("kendoComboBox").text() != '' && $("#ddLCorpUserGroup").data("kendoComboBox").text() != '') {
                        $scope.isBaseReq = true;
                        $scope.isCommonReq = true;
                        $scope.isCorpReq = true;
                        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                            $scope.$apply();
                        }
                    }
                    else if ($("#UserGroupCode").data("kendoComboBox").text() != '' && $("#ddLCorpUserGroup").data("kendoComboBox").text() == '') {
                        $scope.isBaseReq = true;
                        $scope.isCommonReq = true;
                        $scope.isCorpReq = false;
                        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                            $scope.$apply();
                        }
                    }
                    else if ($("#UserGroupCode").data("kendoComboBox").text() == '' && $("#ddLCorpUserGroup").data("kendoComboBox").text() != '') {
                        $scope.isBaseReq = false;
                        $scope.isCommonReq = true;
                        $scope.isCorpReq = true;
                        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                            $scope.$apply();
                        }
                    }
                    else {
                        $scope.isBaseReq = false;
                        $scope.isCommonReq = true;
                        $scope.isCorpReq = false;
                        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                            $scope.$apply();
                        }
                    }
                }
            },
            error: function (result) {

            }
        });
    }
    /*
    $scope.toggleShowPassword = function () {
        $scope.showPassword = !$scope.showPassword;
    }


    if (!$scope.IsNewEmpCorp) {

        $scope.showPassword = false;
        //$scope.GetprimarylangInd();
        $scope.GetMmAccess();
        $scope.bindEmployeeData();
    }

    function VerfiyStrongPassword(pass) {
        var retVal;
        $.ajax({
            url: verfiyStrongPasswordAPI,
            dataType: "json",
            type: 'GET',
            data: {
                pass: pass
            },
            async: false,
            cache: false,
            success: function (result) {
                retVal = result;
            },
            error: function (result) {
            }
        });
        return retVal;
    }

    $scope.test = function (emp) {
        
        emp = localStorageService.get("userProfileData").EmployeeId;
        localStorageService.add("CorpTkRateEmpID", emp);
        var _url = returnAppUrl(true) + "?popup=/Corp/Admin/CorpLFTimeKeeperRateHistory"; // Change Routing
        showInModalWindow($("#dvCorpLFTKRateHistory"), "Timekeeper Rates History", _url, $(window).width() - 150 + "px", $(window).height() - 50 + "px", null, $scope.onHistoryEmpClose);
    }

    $scope.onHistoryEmpClose = function () {
        //Start: Function which will be called when the Legal Professional popup would be closed
        if ($("#dvCorpLFTKRateHistory") !== undefined && $("#dvCorpLFTKRateHistory").data("kendoWindow")) {
            var dialog = $("#dvCorpLFTKRateHistory").data("kendoWindow");
            dialog.destroy();
            $("<div id='dvCorpLFTKRateHistory'></div>").insertAfter("#dvCorpLFTKRateHistoryCont");
            //var pageNum = $('#gridTKratesID').data('kendoGrid').dataSource.page();
            //var grid = $('#gridTKratesID').data('kendoGrid');
            //grid.dataSource.page(pageNum);
            //grid.refresh();
        }
        localStorageService.remove("CorpTkRateEmpID");
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    };

    function validateCorpLangAndPracArea(input) {
        var retVal;
        if ((localStorageService.get("userProfileData").CompanyTypeCode == 'L') || (localStorageService.get("userProfileData").CorpCompanyTypeCode == 'L')) {
            $.ajax({
                url: checkValidLangAndPracAPI,
                dataType: "json",
                data: {
                    timekeeperCategoryCd: $('#ddlNTimekeeperCategory').data("kendoComboBox").value(), //
                    isPreferred: $scope.IsPreferred
                },
                async: false,
                cache: false,
                success: function (result) {
                    result = JSON.parse(result);//kammini 
                    if (input == 'ddlPracArea') {
                        retVal = result.Table[0].PRACTICE_AREA_REQUIRED == 1;
                    }
                    else if (input == 'ddlPrimLang') {
                        //retVal = true;
                        return result.Table[0].LANGUAGE_REQUIRED == 1;
                    }
                },
                error: function (result) {
                    console.log(result)
                }
            });
        }
        else {
            retVal = false;
        }
        return retVal;
    }
    */
    function PopClose()
    {
        var dialogWindow = window.parent.$('#win1').data("kendoWindow");
        if (typeof (dialogWindow) != 'undefined' && dialogWindow)
            dialogWindow.close();
    }
   
}]);

